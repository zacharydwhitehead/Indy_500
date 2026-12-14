import os
from decimal import Decimal
import psycopg2
from psycopg2.extras import RealDictCursor
import random
import secrets
import requests
from email.message import EmailMessage
from datetime import datetime, timedelta
from flask import Flask, request, jsonify
from flask_cors import CORS
import json

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}}, allow_headers=["Content-Type", "X-Session-Token", "X-Group-Pin"])

GMAIL_USER = os.environ.get("GMAIL_USER")
GMAIL_APP_PASSWORD = os.environ.get("GMAIL_APP_PASSWORD")
GROUP_PIN = os.environ.get("GROUP_PIN", "5000")
BREVO_API_KEY = os.environ.get("BREVO_API_KEY")
SENDER_EMAIL = os.environ.get("GMAIL_USER")
ADMIN_NAME = "Zach Whitehead"

def send_verification_email(to_email, name, code):
    res = requests.post(
        "https://api.brevo.com/v3/smtp/email",
        headers={
            "api-key": BREVO_API_KEY,
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        json={
            "sender": {"name": "Indy 500 Crew Hub", "email": SENDER_EMAIL},
            "to": [{"email": to_email, "name": name}],
            "subject": f"Your Indy 500 Crew Hub Code: {code}",
            "textContent": (
                f"Hey {name},\n\n"
                f"Your 4-digit verification code is: {code}\n\n"
                f"This code expires in 15 minutes."
            )
        },
        timeout=10
    )
    print("Brevo Status:", res.status_code, res.text)
    res.raise_for_status()

def check_auth(req):
    token = req.headers.get("X-Session-Token")
    pin = req.headers.get("X-Group-Pin")
    if pin and pin == GROUP_PIN:
        return True
    if not token:
        return False

    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT id FROM friends WHERE session_token = %s;", (token,))
    user = cur.fetchone()
    cur.close()
    conn.close()
    return user is not None

def get_current_user(req):
    token = req.headers.get("X-Session-Token")
    if not token:
        return None

    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT name FROM friends WHERE session_token = %s;", (token,))
    user = cur.fetchone()
    cur.close()
    conn.close()
    return user["name"] if user else None

@app.route("/api/names", methods=["GET"])
def get_names():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT name FROM friends ORDER BY name;")
    names = [row["name"] for row in cur.fetchall()]
    cur.close()
    conn.close()
    return jsonify({"names": names}), 200

@app.route("/api/request-pin", methods=["POST"])
def request_pin():
    name = request.json.get("name")
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT id, email FROM friends WHERE name = %s;", (name,))
    friend = cur.fetchone()

    if not friend or not friend["email"]:
        cur.close()
        conn.close()
        return jsonify({"error": "No email address on file for that name."}), 404

    code = f"{random.randint(1000, 9999)}"
    expires = datetime.utcnow() + timedelta(minutes=15)

    cur.execute(
        "UPDATE friends SET login_pin = %s, pin_expires_at = %s WHERE id = %s;",
        (code, expires, friend["id"])
    )
    conn.commit()
    cur.close()
    conn.close()

    try:
        send_verification_email(friend["email"], name, code)
    except Exception as e:
        print(f"Email send error:", e)
        return jsonify({"error": f"Email provider error: {str(e)}"}), 500

    return jsonify({"sent": True}), 200

@app.route("/api/verify-pin", methods=["POST"])
def verify_pin():
    data = request.json
    name = data.get("name")
    pin = data.get("pin")

    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        "SELECT id, login_pin, pin_expires_at, session_token FROM friends WHERE name = %s;",
        (name,)
    )
    friend = cur.fetchone()

    if (not friend or friend["login_pin"] != pin or 
            datetime.utcnow() > friend["pin_expires_at"]):
        cur.close()
        conn.close()
        return jsonify({"error": "Invalid or expired code."}), 401

    token = friend["session_token"] or secrets.token_hex(24)
    cur.execute(
        "UPDATE friends SET session_token = %s, login_pin = NULL WHERE id = %s;",
        (token, friend["id"])
    )
    conn.commit()
    cur.close()
    conn.close()

    return jsonify({"token": token, "name": name}), 200

DATABASE_URL = os.environ.get("DATABASE_URL")
GROUP_PIN = os.environ.get("GROUP_PIN", "5000")

def get_db():
    return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)

def check_pin(req):
    return req.headers.get("X-Group-Pin") == GROUP_PIN

def calculate_settlements(friends, expenses, payments):
    names = [f["name"] for f in friends]
    if not names:
        return {"total": 0.0, "per_person": 0.0, "balances": [], "settlements": []}

    paid_map = {name: Decimal("0.00") for name in names}
    transfer_adj = {name: Decimal("0.00") for name in names}
    total = Decimal("0.00")

    for exp in expenses:
        amt = Decimal(str(exp["amount"]))
        total += amt
        payer = exp["paid_by"]
        paid_map[payer] = paid_map.get(payer, Decimal("0.00")) + amt

    for pmt in payments:
        amt = Decimal(str(pmt["amount"]))
        sender = pmt["from_person"]
        receiver = pmt["to_person"]
        transfer_adj[sender] = transfer_adj.get(sender, Decimal("0.00")) + amt
        transfer_adj[receiver] = transfer_adj.get(receiver, Decimal("0.00")) - amt

    share = total / Decimal(len(paid_map))
    balances = []
    debtors = []
    creditors = []

    for person, paid in paid_map.items():
        net = round((paid + transfer_adj.get(person, Decimal("0.00"))) - share, 2)
        balances.append({"name": person, "paid": float(round(paid, 2)), "net": float(net)})
        if net < Decimal("-0.01"):
            debtors.append([person, -net])
        elif net > Decimal("0.01"):
            creditors.append([person, net])

    # Greedy matching to minimize Venmo/Zelle transfers
    settlements = []
    i, j = 0, 0
    while i < len(debtors) and j < len(creditors):
        debtor, debt_amt = debtors[i]
        creditor, cred_amt = creditors[j]
        transfer = min(debt_amt, cred_amt)
        
        settlements.append({
            "from": debtor,
            "to": creditor,
            "amount": float(round(transfer, 2))
        })
        
        debtors[i][1] -= transfer
        creditors[j][1] -= transfer
        if debtors[i][1] <= Decimal("0.01"):
            i += 1
        if creditors[j][1] <= Decimal("0.01"):
            j += 1

    return {
        "total": float(round(total, 2)),
        "per_person": float(round(share, 2)),
        "balances": balances,
        "settlements": settlements
    }

@app.route("/")
def health_check():
    return {"status": "Indy 500 Backend is running"}

@app.route("/api/crew", methods=["GET"])
def get_crew():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT name FROM friends ORDER BY name;")
    crew = cur.fetchall()
    cur.close()
    conn.close()
    return jsonify({"crew": [friend["name"] for friend in crew]})

@app.route("/api/trip-data", methods=["GET"])
def get_trip_data():
    if not check_auth(request):
        return jsonify({"error": "Invalid or missing Group PIN"}), 401

    conn = get_db()
    cur = conn.cursor()
    
    cur.execute("SELECT * FROM friends ORDER BY name;")
    friends = cur.fetchall()
    
    cur.execute("SELECT * FROM schedule ORDER BY id;")
    schedule = cur.fetchall()
    
    cur.execute("SELECT * FROM expenses ORDER BY created_at DESC;")
    expenses = cur.fetchall()

    cur.execute("SELECT * FROM packing_items ORDER BY created_at DESC;")
    packing_items = cur.fetchall()

    cur.execute("SELECT * FROM payments ORDER BY created_at DESC;")
    payments = cur.fetchall()
    for p in payments:
        p["amount"] = float(p["amount"])

    split_summary = calculate_settlements(friends, expenses, payments)

    cur.execute("SELECT * FROM grocery_items ORDER BY (purchased_by IS NOT NULL) ASC, created_at DESC;")
    grocery_items = cur.fetchall()
    for g in grocery_items:
        if g["purchased_amount"] is not None:
            g["purchased_amount"] = float(g["purchased_amount"])

    cur.close()
    conn.close()

    # Convert Decimal amounts in expenses to float for JSON serialization
    for e in expenses:
        e["amount"] = float(e["amount"])

    split_summary = calculate_settlements(friends, expenses, payments)
    
    return jsonify({
        "friends": friends,
        "schedule": schedule,
        "expenses": expenses,
        "split": split_summary,
        "packing_items": packing_items,
        "payments": payments,
        "grocery_items": grocery_items
    }), 200

@app.route("/api/packing", methods=["POST"])
def add_packing_item():
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    qty_needed = max(1, int(data.get("qty_needed", 1)))
    initial_claim = max(0, int(data.get("initial_claim", qty_needed)))
    claims = {current_user: initial_claim} if initial_claim > 0 else {}

    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO packing_items (item, brought_by, qty_needed, claims) 
        VALUES (%s, %s, %s, %s::jsonb) RETURNING *;
        """,
        (data["item"], current_user, qty_needed, json.dumps(claims))
    )
    new_item = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(new_item), 201

@app.route("/api/packing/<int:item_id>", methods=["PUT"])
def update_packing_item(item_id):
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT brought_by FROM packing_items WHERE id = %s;", (item_id,))
    row = cur.fetchone()
    if not row:
        cur.close()
        conn.close()
        return jsonify({"error": "Item not found"}), 404

    if row["brought_by"] != current_user and current_user != ADMIN_NAME:
        cur.close()
        conn.close()
        return jsonify({"error": "Only the creator or admin can edit this item."}), 403

    qty_needed = max(1, int(data.get("qty_needed", 1)))
    cur.execute(
        "UPDATE packing_items SET item = %s, qty_needed = %s WHERE id = %s RETURNING *;",
        (data["item"], qty_needed, item_id)
    )
    updated = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(updated), 200

@app.route("/api/packing/<int:item_id>/claim", methods=["POST"])
def claim_packing_item(item_id):
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    claim_qty = max(0, int(request.json.get("qty", 0)))
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT claims FROM packing_items WHERE id = %s;", (item_id,))
    row = cur.fetchone()
    if not row:
        cur.close()
        conn.close()
        return jsonify({"error": "Item not found"}), 404

    claims = row["claims"] or {}
    if claim_qty > 0:
        claims[current_user] = claim_qty
    else:
        claims.pop(current_user, None)  # Remove user's claim if set to 0

    cur.execute(
        "UPDATE packing_items SET claims = %s::jsonb WHERE id = %s RETURNING *;",
        (json.dumps(claims), item_id)
    )
    updated = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(updated), 200

@app.route("/api/packing/<int:item_id>", methods=["DELETE"])
def delete_packing_item(item_id):
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT brought_by FROM packing_items WHERE id = %s;", (item_id,))
    row = cur.fetchone()
    if not row:
        cur.close()
        conn.close()
        return jsonify({"error": "Item not found"}), 404

    if row["brought_by"] != current_user and current_user != ADMIN_NAME:
        cur.close()
        conn.close()
        return jsonify({"error": "Only the person who added this item or admin can remove it."}), 403

    cur.execute("DELETE FROM packing_items WHERE id = %s;", (item_id,))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({"deleted": item_id}), 200

@app.route("/api/expenses", methods=["POST"])
def add_expense():
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401
    
    data = request.json
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO expenses (item, amount, paid_by, created_by) VALUES (%s, %s, %s, %s) RETURNING *;",
        (data["item"], data["amount"], data["paid_by"], current_user)
    )
    new_item = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    new_item["amount"] = float(new_item["amount"])
    return jsonify(new_item), 201

@app.route("/api/expenses/<int:expense_id>", methods=["PUT"])
def update_expense(expense_id):
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    conn = get_db()
    cur = conn.cursor()

    # Check who created this expense
    cur.execute("SELECT created_by, paid_by FROM expenses WHERE id = %s;", (expense_id,))
    exp = cur.fetchone()
    if not exp:
        cur.close()
        conn.close()
        return jsonify({"error": "Expense not found"}), 404

    owner = exp["created_by"] or exp["paid_by"]
    if owner != current_user and current_user != ADMIN_NAME:
        cur.close()
        conn.close()
        return jsonify({"error": "Only the creator or trip admin can modify this expense."}), 403

    cur.execute(
        "UPDATE expenses SET item = %s, amount = %s, paid_by = %s WHERE id = %s RETURNING *;",
        (data["item"], data["amount"], data["paid_by"], expense_id)
    )
    updated_item = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    updated_item["amount"] = float(updated_item["amount"])
    return jsonify(updated_item), 200

@app.route("/api/expenses/<int:expense_id>", methods=["DELETE"])
def delete_expense(expense_id):
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    cur = conn.cursor()

    cur.execute("SELECT created_by, paid_by FROM expenses WHERE id = %s;", (expense_id,))
    exp = cur.fetchone()
    if not exp:
        cur.close()
        conn.close()
        return jsonify({"error": "Expense not found"}), 404

    owner = exp["created_by"] or exp["paid_by"]
    if owner != current_user and current_user != ADMIN_NAME:
        cur.close()
        conn.close()
        return jsonify({"error": "Only the creator or trip admin can modify this expense."}), 403

    # Reset the linked grocery item back to unpaid & editable
    cur.execute(
        """
        UPDATE grocery_items
        SET is_paid = FALSE,
            purchased_by = NULL,
            purchased_amount = NULL,
            expense_id = NULL
        WHERE expense_id = %s;
        """,
        (expense_id,)
    )

    cur.execute("DELETE FROM expenses WHERE id = %s;", (expense_id,))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({"deleted": expense_id}), 200

if __name__ == "__main__":
    app.run(debug=True)

@app.route("/api/payments", methods=["POST"])
def record_payment():
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    from_person = data["from"]
    to_person = data["to"]
    amount = Decimal(str(data["amount"]))

    # Only the person receiving the money (or trip admin) can mark it paid
    if current_user != to_person and current_user != ADMIN_NAME:
        return jsonify({"error": "Only the recipient can mark this payment as received."}), 403

    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO payments (from_person, to_person, amount) VALUES (%s, %s, %s) RETURNING *;",
        (from_person, to_person, amount)
    )
    new_pmt = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    new_pmt["amount"] = float(new_pmt["amount"])
    return jsonify(new_pmt), 201

@app.route("/api/payments/<int:payment_id>", methods=["DELETE"])
def delete_payment(payment_id):
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT to_person FROM payments WHERE id = %s;", (payment_id,))
    pmt = cur.fetchone()
    if not pmt:
        cur.close()
        conn.close()
        return jsonify({"error": "Payment record not found"}), 404

    if pmt["to_person"] != current_user and current_user != ADMIN_NAME:
        cur.close()
        conn.close()
        return jsonify({"error": "Only the recipient or admin can undo this payment."}), 403

    cur.execute("DELETE FROM payments WHERE id = %s;", (payment_id,))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({"deleted": payment_id}), 200

@app.route("/api/friends/<int:friend_id>", methods=["PUT"])
def update_friend_profile(friend_id):
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT name FROM friends WHERE id = %s;", (friend_id,))
    row = cur.fetchone()
    if not row:
        cur.close()
        conn.close()
        return jsonify({"error": "Crew member not found"}), 404

    if row["name"] != current_user and current_user != ADMIN_NAME:
        cur.close()
        conn.close()
        return jsonify({"error": "You can only edit your own profile."}), 403

    data = request.json
    cur.execute(
        """
        UPDATE friends 
        SET favorite_driver = %s, favorite_team = %s, venmo_handle = %s
        WHERE id = %s RETURNING *;
        """,
        (data.get("favorite_driver"), data.get("favorite_team"), data.get("venmo_handle"), friend_id)
    )
    updated = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(updated), 200

@app.route("/api/groceries", methods=["POST"])
def add_grocery_item():
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    qty_needed = max(1, int(data.get("qty_needed", 1)))
    initial_claim = max(0, int(data.get("initial_claim", 0)))
    claims = {current_user: initial_claim} if initial_claim > 0 else {}

    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO grocery_items (item, added_by, qty_needed, claims) 
        VALUES (%s, %s, %s, %s::jsonb) RETURNING *;
        """,
        (data["item"], current_user, qty_needed, json.dumps(claims))
    )
    new_item = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(new_item), 201

@app.route("/api/groceries/<int:item_id>", methods=["PUT"])
def update_grocery_item(item_id):
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    data = request.json
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT added_by FROM grocery_items WHERE id = %s;", (item_id,))
    row = cur.fetchone()
    if not row:
        cur.close()
        conn.close()
        return jsonify({"error": "Item not found"}), 404

    if row["added_by"] != current_user and current_user != ADMIN_NAME:
        cur.close()
        conn.close()
        return jsonify({"error": "Only the creator or admin can edit this item."}), 403

    qty_needed = max(1, int(data.get("qty_needed", 1)))
    cur.execute(
        "UPDATE grocery_items SET item = %s, qty_needed = %s WHERE id = %s RETURNING *;",
        (data["item"], qty_needed, item_id)
    )
    updated = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(updated), 200

@app.route("/api/groceries/<int:item_id>/claim", methods=["POST"])
def claim_grocery_item(item_id):
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    claim_qty = max(0, int(request.json.get("qty", 0)))
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT claims FROM grocery_items WHERE id = %s;", (item_id,))
    row = cur.fetchone()
    if not row:
        cur.close()
        conn.close()
        return jsonify({"error": "Item not found"}), 404

    claims = row["claims"] or {}
    if claim_qty > 0:
        claims[current_user] = claim_qty
    else:
        claims.pop(current_user, None)

    cur.execute(
        "UPDATE grocery_items SET claims = %s::jsonb WHERE id = %s RETURNING *;",
        (json.dumps(claims), item_id)
    )
    updated = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify(updated), 200

@app.route("/api/groceries/<int:item_id>/purchase", methods=["POST"])
def purchase_grocery_item(item_id):
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    amount = Decimal(str(request.json.get("amount", 0)))
    if amount <= 0:
        return jsonify({"error": "Enter a valid dollar amount greater than $0."}), 400

    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT item, purchased_by FROM grocery_items WHERE id = %s;", (item_id,))
    row = cur.fetchone()
    if not row:
        cur.close()
        conn.close()
        return jsonify({"error": "Item not found"}), 404

    if row["purchased_by"]:
        cur.close()
        conn.close()
        return jsonify({"error": "This item was already marked as bought."}), 400

    # 1. Mark grocery item as purchased
    cur.execute(
        "UPDATE grocery_items SET purchased_by = %s, purchased_amount = %s WHERE id = %s;",
        (current_user, amount, item_id)
    )

    # 2. Automatically add to the shared expenses table
    expense_label = f"Groceries: {row['item']}"
    cur.execute(
        "INSERT INTO expenses (item, amount, paid_by, created_by) VALUES (%s, %s, %s, %s);",
        (expense_label, amount, current_user, current_user)
    )

    conn.commit()
    cur.close()
    conn.close()
    return jsonify({"purchased": True}), 200

@app.route("/api/groceries/<int:item_id>", methods=["DELETE"])
def delete_grocery_item(item_id):
    current_user = get_current_user(request)
    if not current_user:
        return jsonify({"error": "Unauthorized"}), 401

    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT added_by FROM grocery_items WHERE id = %s;", (item_id,))
    row = cur.fetchone()
    if not row:
        cur.close()
        conn.close()
        return jsonify({"error": "Item not found"}), 404

    if row["added_by"] != current_user and current_user != ADMIN_NAME:
        cur.close()
        conn.close()
        return jsonify({"error": "Only the creator or admin can delete this item."}), 403

    cur.execute("DELETE FROM grocery_items WHERE id = %s;", (item_id,))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({"deleted": item_id}), 200

import os
from PIL import Image

input_dir = "indy500_cars"
output_dir = "indy500_cars_uniform"
os.makedirs(output_dir, exist_ok=True)

# 1. Find the largest width and height across all 33 cutouts
png_files = [f for f in os.listdir(input_dir) if f.lower().endswith(".png")]
images = [(f, Image.open(os.path.join(input_dir, f)).convert("RGBA")) for f in png_files]

max_w = max(img.width for _, img in images)
max_h = max(img.height for _, img in images)

# Optional breathing room around edges (in pixels)
pad = 12
canvas_w = max_w + (pad * 2)
canvas_h = max_h + (pad * 2)

# 2. Place every car onto an identical transparent canvas
for filename, img in images:
    canvas = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    
    # Center horizontally, align tires to the same bottom baseline
    x = (canvas_w - img.width) // 2
    y = canvas_h - pad - img.height
    
    canvas.paste(img, (x, y), img)
    canvas.save(os.path.join(output_dir, filename), "PNG")

print(f"Done! Saved {len(images)} uniform PNGs ({canvas_w}x{canvas_h}px) to '{output_dir}/'.")
