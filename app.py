import os
from decimal import Decimal
import psycopg2
from psycopg2.extras import RealDictCursor
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

DATABASE_URL = os.environ.get("DATABASE_URL")
GROUP_PIN = os.environ.get("GROUP_PIN", "5000")

def get_db():
    return psycopg2.connect(DATABASE_URL, cursor_factory=RealDictCursor)

def check_pin(req):
    return req.headers.get("X-Group-Pin") == GROUP_PIN

@app.route("/api/verify-pin", methods=["POST"])
def verify_pin():
    if check_pin(request):
        return jsonify({"valid": True}), 200
    return jsonify({"valid": False, "error": "Invalid PIN"}), 401

def calculate_settlements(friends, expenses):
    names = [f["name"] for f in friends]
    if not names:
        return {"total": 0.0, "per_person": 0.0, "balances": [], "settlements": []}

    paid_map = {name: Decimal("0.00") for name in names}
    total = Decimal("0.00")

    for exp in expenses:
        amt = Decimal(str(exp["amount"]))
        total += amt
        payer = exp["paid_by"]
        paid_map[payer] = paid_map.get(payer, Decimal("0.00")) + amt

    share = total / Decimal(len(paid_map))
    balances = []
    debtors = []
    creditors = []

    for person, paid in paid_map.items():
        net = round(paid - share, 2)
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
    if not check_pin(request):
        return jsonify({"error": "Invalid or missing Group PIN"}), 401

    conn = get_db()
    cur = conn.cursor()
    
    cur.execute("SELECT * FROM friends ORDER BY name;")
    friends = cur.fetchall()
    
    cur.execute("SELECT * FROM schedule ORDER BY id;")
    schedule = cur.fetchall()
    
    cur.execute("SELECT * FROM expenses ORDER BY created_at DESC;")
    expenses = cur.fetchall()
    
    cur.close()
    conn.close()

    # Convert Decimal amounts in expenses to float for JSON serialization
    for e in expenses:
        e["amount"] = float(e["amount"])

    split_summary = calculate_settlements(friends, expenses)
    
    return jsonify({
        "friends": friends,
        "schedule": schedule,
        "expenses": expenses,
        "split": split_summary
    })

@app.route("/api/expenses", methods=["POST"])
def add_expense():
    if not check_pin(request):
        return jsonify({"error": "Invalid Group PIN"}), 401
    data = request.json
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO expenses (item, amount, paid_by) VALUES (%s, %s, %s) RETURNING *;",
        (data["item"], data["amount"], data["paid_by"])
    )
    new_item = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    new_item["amount"] = float(new_item["amount"])
    return jsonify(new_item), 201

@app.route("/api/expenses/<int:expense_id>", methods=["DELETE"])
def delete_expense(expense_id):
    if not check_pin(request):
        return jsonify({"error": "Invalid Group PIN"}), 401
        
    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM expenses WHERE id = %s;", (expense_id,))
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({"deleted": expense_id}), 200

@app.route("/api/expenses/<int:expense_id>", methods=["PUT"])
def update_expense(expense_id):
    if not check_pin(request):
        return jsonify({"error": "Invalid Group PIN"}), 401
        
    data = request.json
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        "UPDATE expenses SET item = %s, amount = %s, paid_by = %s WHERE id = %s RETURNING *;",
        (data["item"], data["amount"], data["paid_by"], expense_id)
    )
    updated_item = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    
    if not updated_item:
        return jsonify({"error": "Expense not found"}), 404
        
    updated_item["amount"] = float(updated_item["amount"])
    return jsonify(updated_item), 200

if __name__ == "__main__":
    app.run(debug=True)