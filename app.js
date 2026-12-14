  const API_BASE = "https://indy-500.onrender.com";
  const CACHE_KEY = "indy500_trip_cache";
  const TOKEN_STORAGE_KEY = "indy500_session_token";
  const USER_STORAGE_KEY = "indy500_current_user";
  const pinInputs = document.querySelectorAll("#pin-group .pin-box");
  const ADMIN_NAME = "Zach Whitehead";
  let cachedTripData = null;
  let editingExpenseId = null;
  let editingPackingId = null;
  let editingGroceryId = null;

const CAR_IMAGES = {
  "Josef Newgarden": "indy500_cars_uniform/02_josef_newgarden.png",
  "Scott McLaughlin": "indy500_cars_uniform/03_scott_mclaughlin.png",
  "Caio Collet": "indy500_cars_uniform/04_caio_collet.png",
  "Pato O'Ward": "indy500_cars_uniform/05_pato_oward.png",
  "Helio Castroneves": "indy500_cars_uniform/06_helio_castroneves.png",
  "Nolan Siegel": "indy500_cars_uniform/06_siegel_nolan_siegel.png",
  "Christian Lundgaard": "indy500_cars_uniform/07_christian_lundgaard.png",
  "Kyffin Simpson": "indy500_cars_uniform/08_kyffin_simpson.png",
  "Scott Dixon": "indy500_cars_uniform/09_scott_dixon.png",
  "Alex Palou": "indy500_cars_uniform/10_alex_palou.png",
  "Katherine Legge": "indy500_cars_uniform/11_katherine_legge.png",
  "David Malukas": "indy500_cars_uniform/12_david_malukas.png",
  "Santino Ferrucci": "indy500_cars_uniform/14_santino_ferrucci.png",
  "Graham Rahal": "indy500_cars_uniform/15_graham_rahal.png",
  "Romain Grosjean": "indy500_cars_uniform/18_romain_grosjean.png",
  "Dennis Hauger": "indy500_cars_uniform/19_dennis_hauger.png",
  "Alexander Rossi": "indy500_cars_uniform/20_alexander_rossi.png",
  "Christian Rasmussen": "indy500_cars_uniform/21_christian_rasmussen.png",
  "Conor Daly": "indy500_cars_uniform/23_conor_daly.png",
  "Jack Harvey": "indy500_cars_uniform/24_jack_harvey.png",
  "Will Power": "indy500_cars_uniform/26_will_power.png",
  "Kyle Kirkwood": "indy500_cars_uniform/27_kyle_kirkwood.png",
  "Marcus Ericsson": "indy500_cars_uniform/28_marcus_ericsson.png",
  "Ryan Hunter-Reay": "indy500_cars_uniform/31_ryan_hunter_reay.png",
  "Ed Carpenter": "indy500_cars_uniform/33_ed_carpenter.png",
  "Louis Foster": "indy500_cars_uniform/45_louis_foster.png",
  "Mick Schumacher": "indy500_cars_uniform/47_mick_schumacher.png",
  "Jacob Abel": "indy500_cars_uniform/51_jacob_abel.png",
  "Felix Rosenqvist": "indy500_cars_uniform/60_felix_rosenqvist.png",
  "Marcus Armstrong": "indy500_cars_uniform/66_marcus_armstrong.png",
  "Takuma Sato": "indy500_cars_uniform/75_takuma_sato.png",
  "Rinus VeeKay": "indy500_cars_uniform/76_rinus_veekay.png",
  "Sting Ray Robb": "indy500_cars_uniform/77_sting_ray_robb.png"
};

function getCarGraphicHtml(driverName, fallbackSvg = "") {
  const filename = CAR_IMAGES[driverName];
  if (filename) {
    return `<img src="/indy500_cars_uniform/${filename}" alt="${driverName} IndyCar" class="driver-car-img" loading="lazy">`;
  }
  return fallbackSvg;
}


const INDY_CAR_DRIVERS = {
  "marco andretti":     { num: "98", team: "Andretti Global",        engine: "Honda", bg: "#1e3a8a", fg: "#ffffff", accent: "#ef4444", car_img: "" },
  "jacob abel":         { num: "51", team: "Abel Motorsports",       engine: "Chevy", bg: "#dc2626", fg: "#ffffff", accent: "#0f172a", car_img: "" },
  "ed carpenter":       { num: "33", team: "Ed Carpenter Racing",    engine: "Chevy", bg: "#0f172a", fg: "#f97316", accent: "#f97316", car_img: "" }, 
  "takuma sato":        { num: "23", team: "Dreyer & Reinbold",      engine: "Honda", bg: "#dc2626", fg: "#ffffff", accent: "#facc15", car_img: "" },
  "kyle larson":        { num: "17", team: "Arrow McLaren / Hendrick", engine: "Chevy", bg: "#1d4ed8", fg: "#ffffff", accent: "#ff6b00", car_img: "" },
  "helio castroneves":  { num: "06", team: "Meyer Shank Racing",     engine: "Honda", bg: "#db2777", fg: "#ffffff", accent: "#0f172a", car_img: "" },
  "hélio castroneves":  { num: "06", team: "Meyer Shank Racing",     engine: "Honda", bg: "#db2777", fg: "#ffffff", accent: "#0f172a", car_img: "" },
  "josef newgarden":    { num: "2",  team: "Team Penske",            engine: "Chevy", bg: "#dc2626", fg: "#ffffff", accent: "#f8fafc", car_img: "indy500_cars_uniform/02_josef_newgarden.png" },
  "scott mclaughlin":   { num: "3",  team: "Team Penske",            engine: "Chevy", bg: "#facc15", fg: "#0f172a", accent: "#dc2626", car_img: "indy500_cars_uniform/03_scott_mclaughlin.png" },
  "josh pierson":       { num: "4",  team: "A.J. Foyt Enterprises",  engine: "Chevy", bg: "#1e3a8a", fg: "#ffffff", accent: "#ef4444", car_img: "" },
  "pato o'ward":        { num: "5",  team: "Arrow McLaren",          engine: "Chevy", bg: "#ff6b00", fg: "#0f172a", accent: "#0284c7", car_img: "indy500_cars_uniform/05_pato_oward.png" },
  "pato oward":         { num: "5",  team: "Arrow McLaren",          engine: "Chevy", bg: "#ff6b00", fg: "#0f172a", accent: "#0284c7", car_img: "indy500_cars_uniform/05_pato_oward.png" },
  "scott dixon":        { num: "6",  team: "Arrow McLaren",          engine: "Chevy", bg: "#ff6b00", fg: "#ffffff", accent: "#0f172a", car_img: "indy500_cars_uniform/09_scott_dixon.png" },
  "felix rosenqvist":   { num: "7",  team: "Arrow McLaren",          engine: "Chevy", bg: "#ff6b00", fg: "#0f172a", accent: "#38bdf8", car_img: "indy500_cars_uniform/60_felix_rosenqvist.png" },
  "kyffin simpson":     { num: "8",  team: "Chip Ganassi Racing",    engine: "Honda", bg: "#0284c7", fg: "#ffffff", accent: "#facc15", car_img: "indy500_cars_uniform/08_kyffin_simpson.png" },
  "christian lundgaard":{ num: "9",  team: "Chip Ganassi Racing",    engine: "Honda", bg: "#dc2626", fg: "#ffffff", accent: "#f97316", car_img: "indy500_cars_uniform/07_christian_lundgaard.png" },
  "alex palou":         { num: "10", team: "Chip Ganassi Racing",    engine: "Honda", bg: "#facc15", fg: "#dc2626", accent: "#dc2626", car_img: "indy500_cars_uniform/10_alex_palou.png" },
  "álex palou":         { num: "10", team: "Chip Ganassi Racing",    engine: "Honda", bg: "#facc15", fg: "#dc2626", accent: "#dc2626", car_img: "indy500_cars_uniform/10_alex_palou.png" },
  "david malukas":      { num: "12", team: "Team Penske",            engine: "Chevy", bg: "#0f172a", fg: "#ffffff", accent: "#dc2626", car_img: "indy500_cars_uniform/12_david_malukas.png" },
  "santino ferrucci":   { num: "14", team: "A.J. Foyt Enterprises",  engine: "Chevy", bg: "#dc2626", fg: "#ffffff", accent: "#f8fafc", car_img: "indy500_cars_uniform/14_santino_ferrucci.png" },
  "dennis hauger":      { num: "14", team: "A.J. Foyt Enterprises",  engine: "Chevy", bg: "#1d4ed8", fg: "#ffffff", accent: "#facc15", car_img: "indy500_cars_uniform/19_dennis_hauger.png" },
  "graham rahal":       { num: "15", team: "Rahal Letterman Lanigan",engine: "Honda", bg: "#16a34a", fg: "#ffffff", accent: "#f8fafc", car_img: "indy500_cars_uniform/15_graham_rahal.png" },
  "alex dunne":         { num: "18", team: "Dale Coyne Racing",      engine: "Honda", bg: "#1e293b", fg: "#38bdf8", accent: "#38bdf8", car_img: "" },
  "nikita johnson":     { num: "19", team: "Dale Coyne Racing",      engine: "Honda", bg: "#1e293b", fg: "#facc15", accent: "#facc15", car_img: "" },
  "alexander rossi":    { num: "20", team: "Ed Carpenter Racing",    engine: "Chevy", bg: "#0284c7", fg: "#ffffff", accent: "#f97316", car_img: "indy500_cars_uniform/20_alexander_rossi.png" },
  "christian rasmussen":{ num: "21", team: "Ed Carpenter Racing",    engine: "Chevy", bg: "#f97316", fg: "#ffffff", accent: "#0284c7", car_img: "indy500_cars_uniform/21_christian_rasmussen.png" },
  "colton herta":       { num: "22", team: "Team Penske",            engine: "Chevy", bg: "#facc15", fg: "#dc2626", accent: "#dc2626", car_img: "" },
  "conor daly":         { num: "24", team: "Dreyer & Reinbold",      engine: "Honda", bg: "#1d4ed8", fg: "#ffffff", accent: "#f97316", car_img: "indy500_cars_uniform/23_conor_daly.png" },
  "will power":         { num: "26", team: "Andretti Global",        engine: "Honda", bg: "#facc15", fg: "#0f172a", accent: "#dc2626", car_img: "indy500_cars_uniform/26_will_power.png" },
  "kyle kirkwood":      { num: "27", team: "Andretti Global",        engine: "Honda", bg: "#db2777", fg: "#ffffff", accent: "#0f172a", car_img: "indy500_cars_uniform/27_kyle_kirkwood.png" },
  "marcus ericsson":    { num: "28", team: "Andretti Global",        engine: "Honda", bg: "#0284c7", fg: "#ffffff", accent: "#facc15", car_img: "indy500_cars_uniform/28_marcus_ericsson.png" },
  "ryan hunter-reay":   { num: "31", team: "Arrow McLaren",          engine: "Chevy", bg: "#ff6b00", fg: "#ffffff", accent: "#0f172a", car_img: "indy500_cars_uniform/31_ryan_hunter_reay.png" },
  "louis foster":       { num: "45", team: "Rahal Letterman Lanigan",engine: "Honda", bg: "#0f172a", fg: "#38bdf8", accent: "#38bdf8", car_img: "indy500_cars_uniform/45_louis_foster.png" },
  "marcus armstrong":   { num: "60", team: "Meyer Shank Racing",     engine: "Honda", bg: "#db2777", fg: "#ffffff", accent: "#0f172a", car_img: "indy500_cars_uniform/66_marcus_armstrong.png" },
  "mick schumacher":    { num: "66", team: "Meyer Shank Racing",     engine: "Honda", bg: "#e11d48", fg: "#ffffff", accent: "#f8fafc", car_img: "indy500_cars_uniform/47_mick_schumacher.png" },
  "rinus veekay":       { num: "76", team: "Juncos Hollinger Racing",engine: "Chevy", bg: "#16a34a", fg: "#ffffff", accent: "#f8fafc", car_img: "indy500_cars_uniform/76_rinus_veekay.png" },
  "nolan siegel":       { num: "77", team: "Juncos Hollinger Racing",engine: "Chevy", bg: "#16a34a", fg: "#0f172a", accent: "#facc15", car_img: "indy500_cars_uniform/77_sting_ray_robb.png" }
};

const DRIVER_DISPLAY_NAMES = [
  "Alex Dunne",
  "Álex Palou",
  "Alexander Rossi",
  "Christian Lundgaard",
  "Christian Rasmussen",
  "Colton Herta",
  "Conor Daly",
  "David Malukas",
  "Dennis Hauger",
  "Ed Carpenter",
  "Felix Rosenqvist",
  "Graham Rahal",
  "Hélio Castroneves",
  "Jacob Abel",
  "Josef Newgarden",
  "Josh Pierson",
  "Kyffin Simpson",
  "Kyle Kirkwood",
  "Kyle Larson",
  "Louis Foster",
  "Marco Andretti",
  "Marcus Armstrong",
  "Marcus Ericsson",
  "Mick Schumacher",
  "Nikita Johnson",
  "Nolan Siegel",
  "Pato O'Ward",
  "Rinus VeeKay",
  "Ryan Hunter-Reay",
  "Santino Ferrucci",
  "Scott Dixon",
  "Scott McLaughlin",
  "Takuma Sato",
  "Will Power"
];

function buildDriverSelectOptions(selectedDriver) {
  const current = (selectedDriver || "").trim();
  let matched = false;

  const options = DRIVER_DISPLAY_NAMES.map(name => {
    const car = INDY_CAR_DRIVERS[name.toLowerCase()];
    const label = car ? `#${car.num} — ${name} (${car.team})` : name;
    const isSelected = current.toLowerCase() === name.toLowerCase();
    if (isSelected) matched = true;
    return `<option value="${name}" ${isSelected ? "selected" : ""}>${label}</option>`;
  });

  // Preserve an existing custom driver value if not in the preset list
  if (current && !matched) {
    options.unshift(`<option value="${current}" selected>${current}</option>`);
  }

  return `<option value="">-- Select Favorite Driver --</option>` + options.join("");
}

function buildTeamSelectOptions(selectedTeam) {
  const current = (selectedTeam || "").trim();
  const teams = [
    "Abel Motorsports",
    "A.J. Foyt Enterprises",
    "Andretti Global",
    "Arrow McLaren",
    "Chip Ganassi Racing",
    "Dale Coyne Racing",
    "Dreyer & Reinbold Racing",
    "Ed Carpenter Racing",
    "Juncos Hollinger Racing",
    "Meyer Shank Racing",
    "Rahal Letterman Lanigan Racing",
    "Team Penske"
  ];

  let matched = false;
  const options = teams.map(team => {
    const isSelected = current.toLowerCase() === team.toLowerCase();
    if (isSelected) matched = true;
    return `<option value="${team}" ${isSelected ? "selected" : ""}>${team}</option>`;
  });

  // Preserve an existing custom team value if not in the preset list
  if (current && !matched) {
    options.unshift(`<option value="${current}" selected>${current}</option>`);
  }

  return `<option value="">-- Select Favorite Team --</option>` + options.join("");
}

function syncTeamFromDriver(driverName) {
  const teamSelect = document.getElementById("prof-team");
  if (!teamSelect || !driverName) return;
  const car = INDY_CAR_DRIVERS[driverName.trim().toLowerCase()];
  if (!car) return;

  const cleanTeam = car.team.replace(/\s*\(Indy 500\)/i, "").trim();
  const match = Array.from(teamSelect.options).find(opt =>
    opt.value.toLowerCase().includes(cleanTeam.toLowerCase()) ||
    cleanTeam.toLowerCase().includes(opt.value.toLowerCase())
  );
  if (match) teamSelect.value = match.value;
}

function renderIndyCarSVG(car) {
  return `
    <svg viewBox="0 0 260 72" width="100%" style="max-width:240px; height:auto; display:block; margin:6px auto 2px auto;" xmlns="http://w3.org">
      <!-- Rear Wing -->
      <rect x="8" y="14" width="14" height="26" rx="2" fill="${car.accent}" />
      <rect x="4" y="12" width="22" height="5" rx="1.5" fill="${car.bg}" stroke="${car.accent}" stroke-width="1.2" />
      <!-- Engine Cover & Sidepod -->
      <path d="M22 36 L68 20 L125 24 L175 38 L235 44 L235 50 L22 50 Z" fill="${car.bg}" stroke="${car.accent}" stroke-width="1.5" />
      <!-- Livery Accent Stripe -->
      <path d="M45 38 L130 32 L210 45 L45 46 Z" fill="${car.accent}" opacity="0.9" />
      <!-- Aeroscreen / Cockpit Halo -->
      <path d="M108 24 Q124 14 142 26 L112 28 Z" fill="#0f172a" stroke="#94a3b8" stroke-width="1.5" />
      <!-- Front Wing -->
      <path d="M218 45 L254 47 L254 52 L215 52 Z" fill="${car.bg}" stroke="${car.accent}" stroke-width="1.2" />
      <rect x="244" y="40" width="8" height="12" rx="1.5" fill="${car.accent}" />
      <!-- Car Number on Engine Cover -->
      <text x="68" y="39" fill="${car.fg}" font-family="system-ui, sans-serif" font-weight="900" font-style="italic" font-size="13" text-anchor="middle">${car.num}</text>
      <!-- Rear Tire -->
      <circle cx="46" cy="48" r="16" fill="#1e293b" stroke="#0f172a" stroke-width="2" />
      <circle cx="46" cy="48" r="8" fill="#475569" />
      <circle cx="46" cy="48" r="3" fill="${car.accent}" />
      <!-- Front Tire -->
      <circle cx="198" cy="49" r="14.5" fill="#1e293b" stroke="#0f172a" stroke-width="2" />
      <circle cx="198" cy="49" r="7" fill="#475569" />
      <circle cx="198" cy="49" r="2.5" fill="${car.accent}" />
    </svg>
  `;
}

function getDriverCarBadge(driverName) {
  if (!driverName) return "";
  const key = driverName.trim().toLowerCase();
  const car = INDY_CAR_DRIVERS[key] || Object.entries(INDY_CAR_DRIVERS).find(([k]) => key.includes(k) || k.includes(key))?.[1];

  if (!car) {
    return `
      <div style="display:flex; align-items:center; gap:10px; background:rgba(30,41,59,0.8); border:1px solid #334155; border-radius:10px; padding:10px 12px; margin-top:10px;">
        <div style="font-size:1.5rem;">🏎️</div>
        <div>
          <div style="font-size:0.7rem; color:#94a3b8; text-transform:uppercase; letter-spacing:0.05em;">Backing Driver</div>
          <div style="font-weight:700; font-size:0.95rem; color:#f8fafc;">${driverName}</div>
        </div>
      </div>
    `;
  }

  const carVisual = car.car_img
    ? `<img src="${car.car_img}" alt="#${car.num} ${driverName}" style="display:block; margin:0 auto; width:100%; max-width:260px; max-height:110px; object-fit:contain; object-position:center; border-radius:6px;" onerror="this.outerHTML=\`${renderIndyCarSVG(car).replace(/"/g, "&quot;")}\`">`
    : renderIndyCarSVG(car);

  return `
    <div style="background:linear-gradient(135deg, rgba(30,41,59,0.95), rgba(15,23,42,0.95)); border:1px solid ${car.accent}; border-radius:10px; padding:12px; margin-top:10px;">
      <div style="display:flex; align-items:center; gap:12px;">
        <!-- Styled IndyCar Number Plate -->
        <div style="min-width:46px; height:46px; border-radius:8px; background:${car.bg}; color:${car.fg}; border:2px solid ${car.accent}; display:flex; align-items:center; justify-content:center; font-weight:900; font-size:1.3rem; font-style:italic; letter-spacing:-0.03em; box-shadow:0 2px 8px rgba(0,0,0,0.35);">
          #${car.num}
        </div>
        <div style="flex:1; min-width:0;">
          <div style="font-size:0.7rem; color:#94a3b8; text-transform:uppercase; letter-spacing:0.05em;">2027 IndyCar Entry</div>
          <div style="font-weight:700; font-size:1rem; color:#f8fafc; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${driverName}</div>
          <div style="font-size:0.8rem; color:#cbd5e1;">${car.team} • ${car.engine}</div>
        </div>
      </div>

      <!-- Car Livery Illustration / Photo -->
      <div style="margin-top:8px; padding-top:8px; border-top:1px solid rgba(51,65,85,0.6);">
        ${carVisual}
      </div>
    </div>
  `;
}

function getDriverCarPill(driverName) {
  if (!driverName) return "";
  const key = driverName.trim().toLowerCase();
  const car = INDY_CAR_DRIVERS[key] || Object.entries(INDY_CAR_DRIVERS).find(([k]) => key.includes(k) || k.includes(key))?.[1];
  if (!car) return "";

  return `<span style="display:inline-block; background:${car.bg}; color:${car.fg}; border:1px solid ${car.accent}; padding:1px 6px; border-radius:4px; font-weight:800; font-size:0.75rem; font-style:italic; margin-left:6px; vertical-align:middle;">#${car.num}</span>`;
}

//Format Money Amounts to Currency Style
function formatMoney(val) {
    return Number(val || 0).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })
}

function shortName(fullName) {
    if (!fullName) return "";
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) return parts[0];
    return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

function venmoLink(handle, amount = null, note = "Indy 500 Crew") {
  if (!handle) return "";
  const clean = handle.replace(/^@+/, "").trim();
  let url = `https://venmo.com/${encodeURIComponent(clean)}`;
  if (amount && amount > 0) {
    url = `https://venmo.com/${encodeURIComponent(clean)}?txn=pay&amount=${Number(amount).toFixed(2)}&note=${encodeURIComponent(note)}`;
  }
  return url;
}

  function switchTab(tabId, btn) {
    document.querySelectorAll(".tab-content").forEach(el => el.classList.remove("active"));
    document.querySelectorAll("nav button").forEach(el => el.classList.remove("active"));
    document.getElementById("tab-" + tabId).classList.add("active");
    btn.classList.add("active");
    closeCrewProfile();
  }

  function goToTab(tabId) {
    const navBtn = document.querySelector(`nav button[onclick*="'${tabId}'"]`);
    if (navBtn) {
        switchTab(tabId, navBtn)
        window.scrollTo({top: 0, behavior: "smooth" });
    }
  }

  function unlockAppUI() {
    document.getElementById("pin-gate").style.display = "none";
    document.getElementById("app-main").style.display = "block";
    document.getElementById("app-nav").style.display = "flex";

    const currentUser = localStorage.getItem(USER_STORAGE_KEY);
    const badge = document.getElementById("current-user-badge");
    if (currentUser && badge) {
      badge.textContent = `👤 ${currentUser} ▾`;
      badge.style.display = "inline-block";
    }
  }

function lockAppUI(msg = "") {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    document.getElementById("pin-gate").style.display = "block";
    document.getElementById("identity-step").style.display = "block";
    document.getElementById("pin-step").style.display = "none";
    document.getElementById("app-main").style.display = "none";
    document.getElementById("app-nav").style.display = "none";
    const badge = document.getElementById("current-user-badge");
    if (badge) badge.style.display = "none";
    document.getElementById("sync-time").textContent = "Locked";
    document.getElementById("pin-status-msg").textContent = msg;
    pinInputs.forEach(i => i.value = "");
    loadCrewNames();
  }

 function resetToNameSelect() {
    document.getElementById("pin-step").style.display = "none";
    document.getElementById("identity-step").style.display = "block";
    document.getElementById("pin-status-msg").textContent = "";
    pinInputs.forEach(i => i.value = "");
  }

  function switchUser() {
    if (confirm("Log out and switch crew member?")) {
      lockAppUI();
    }
  }

// 1. Fetch public list of crew names for the login dropdown
  async function loadCrewNames() {
    const select = document.getElementById("user-select");
    const statusMsg = document.getElementById("pin-status-msg");
    try {
      const res = await fetch(`${API_BASE}/api/names`);
      if (!res.ok) throw new Error("Failed to load names");
      const data = await res.json();
      select.innerHTML = `<option value="" disabled selected>Select your name...</option>` +
        (data.names || []).map(name => `<option value="${name}">${name}</option>`).join("");
    } catch (err) {
      statusMsg.textContent = "⚠️ Waking up server... refresh in 30 seconds.";
    }
  }

  // 2. Request a 4-digit code to be emailed to the selected crew member
  async function requestEmailCode() {
    const name = document.getElementById("user-select").value;
    const statusMsg = document.getElementById("pin-status-msg");
    const btn = document.getElementById("send-code-btn");
    if (!name) return alert("Please pick your name first.");

    btn.disabled = true;
    btn.textContent = "Sending email...";
    statusMsg.textContent = "";

    try {
      const res = await fetch(`${API_BASE}/api/request-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name })
      });
      const data = await res.json();

      if (!res.ok) {
        statusMsg.textContent = `❌ ${data.error || "Could not send email."}`;
        return;
      }

      document.getElementById("identity-step").style.display = "none";
      document.getElementById("pin-step").style.display = "block";
      document.getElementById("code-sent-msg").textContent = `📧 Code emailed to ${name}! Check your inbox:`;
      pinInputs[0].focus();
    } catch (err) {
      statusMsg.textContent = "⚠️ Network error sending code. Try again.";
    } finally {
      btn.disabled = false;
      btn.textContent = "Email Me a Code";
    }
  }

  // 3. Verify the 4-digit PIN and store the permanent session token
  async function verifyEmailPin(pin) {
    const name = document.getElementById("user-select").value;
    const statusMsg = document.getElementById("pin-status-msg");
    statusMsg.textContent = "Verifying code...";

    try {
      const res = await fetch(`${API_BASE}/api/verify-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, pin })
      });

      if (res.status === 401) {
        statusMsg.textContent = "❌ Invalid or expired code — try again.";
        pinInputs.forEach(i => i.value = "");
        pinInputs[0].focus();
        return;
      }
      if (!res.ok) throw new Error("Verification failed");

      const data = await res.json();
      localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      localStorage.setItem(USER_STORAGE_KEY, data.name);
      statusMsg.textContent = "";
      loadTripData();
    } catch (err) {
      statusMsg.textContent = "⚠️ Cannot reach server to verify code.";
    }
  }

  // 4. Load all trip details using the saved X-Session-Token
  async function loadTripData() {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return lockAppUI();

    const statusEl = document.getElementById("net-status");

    try {
      const res = await fetch(`${API_BASE}/api/trip-data`, {
        headers: { "X-Session-Token": token }
      });

      if (res.status === 401) {
        return lockAppUI("Session expired — please verify your email again.");
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      cachedTripData = data;
      localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: new Date().toLocaleTimeString(), data }));
      populatePaidByDropdown();

      statusEl.textContent = "Online";
      statusEl.classList.remove("offline");
      document.getElementById("sync-time").textContent = "Synced " + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

      unlockAppUI();
      renderData(data);
    } catch (err) {
      console.error("Load error:", err);
      const cached = localStorage.getItem(CACHE_KEY);
      if (token && cached) {
        const parsed = JSON.parse(cached);
        cachedTripData = parsed.data;
        statusEl.textContent = "Offline Cache";
        statusEl.classList.add("offline");
        document.getElementById("sync-time").textContent = "Cached at " + parsed.timestamp;
        unlockAppUI();
        renderData(parsed.data);
      } else if (token) {
        statusEl.textContent = "Waking Server...";
        statusEl.classList.add("offline");
        document.getElementById("sync-time").textContent = "Server booting - refresh in 30s";
        unlockAppUI();
      } else {
        lockAppUI();
      }
    }

    loadImsWeather();
  }

  function renderData(data) {
    const setHTML = (id, html) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = html;
    };

    const currentUser = localStorage.getItem(USER_STORAGE_KEY);
    const friends = data.friends || [];

    // Populate dropdowns with current user pre-selected
    const options = friends.map(f =>
      `<option value="${f.name}" ${f.name === currentUser ? "selected" : ""}>${f.name}</option>`
    ).join("");
    setHTML("pin-author", options);
    setHTML("exp-paid-by", options);

    //Packing List
    const packItems = data.packing_items || [];
    setHTML("packing-list", packItems.length
        ? packItems.map(p => {
            const claims = p.claims || {};
            const totalClaimed = Object.values(claims).reduce((sum, n) => sum + Number(n), 0);
            const needed = p.qty_needed || 1;
            const myClaim = claims[currentUser] || 0;
            const isFulfilled = totalClaimed >= needed;
            const canModify = p.brought_by === currentUser || currentUser === ADMIN_NAME;

            const breakdown = Object.entries(claims)
                .map(([person, count]) => `${shortName(person)} (${count})`)
                .join(", ");

            return `
                <div class="row" style="flex-direction:column; align-items:stretch; gap:8px;">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                        <div>
                            <strong>${p.item}</strong>
                            <span class="badge" style="margin-left:6px; background:${isFulfilled ? "#14532d" : "#334155"}; color:${isFulfilled ? "#86efac" : "#e2e8f0"};">
                                ${totalClaimed} / ${needed} claimed
                            </span><br>
                            <span style="font-size:0.75rem; color:#94a3b8;">
                                ${breakdown ? `Claimed by: ${breakdown}` : `Added by ${shortName(p.brought_by)} • None claimed yet`}
                            </span>
                        </div>
                        ${canModify ? `
                            <div style="display:flex; gap:6px;">
                                <button onclick="startEditPacking(${p.id})" style="width:auto; margin:0; padding:4px 8px; background:#334155; color:#e2e8f0; font-size:0.8rem;">✏️</button>
                                <button onclick="deletePackingItem(${p.id}, '${p.item.replace(/'/g, "\\'")}')" style="width:auto; margin:0; padding:4px 8px; background:#7f1d1d; color:#fca5a5; font-size:0.8rem;">×</button>
                            </div>
                        ` : ""}
                    </div>

                    <div style="display:flex; align-items:center; gap:8px; background:#0f172a; padding:6px 10px; border-radius:8px; border:1px solid #334155;">
                        <span style="font-size:0.8rem; color:#94a3b8; flex:1;">My contribution:</span>
                        <input type="number" id="claim-input-${p.id}" min="0" value="${myClaim}" style="width:65px; margin:0; padding:4px 8px; text-align:center;">
                        <button onclick="claimPackingItem(${p.id})" style="width:auto; margin:0; padding:5px 10px; font-size:0.8rem;">
                            ${myClaim > 0 ? "Update" : "Claim"}
                        </button>
                    </div>
                </div>
            `;
        }).join("")
    : `<p style="margin-top:6px;">No items claimed yet — add what you're bringing!</p>`
  );

    //Grocery List
    const grocItems = data.grocery_items || [];
  setHTML("grocery-list", grocItems.length
    ? grocItems.map(g => {
        const claims = g.claims || {};
        const totalClaimed = Object.values(claims).reduce((sum, n) => sum + Number(n), 0);
        const needed = g.qty_needed || 1;
        const myClaim = claims[currentUser] || 0;
        const isBought = Boolean(g.purchased_by);
        const canModify = g.added_by === currentUser || currentUser === ADMIN_NAME;

        const breakdown = Object.entries(claims)
          .map(([person, count]) => `${shortName(person)} (${count})`)
          .join(", ");

        return `
          <div class="row" style="flex-direction:column; align-items:stretch; gap:8px; opacity:${isBought ? "0.7" : "1"};">
            <div style="display:flex; justify-content:space-between; align-items:flex-start;">
              <div>
                <strong style="${isBought ? "text-decoration:line-through; color:#94a3b8;" : ""}">${g.item}</strong>
                ${isBought
                  ? `<span class="badge" style="margin-left:6px; background:#14532d; color:#86efac;">✅ Bought ($${formatMoney(g.purchased_amount)})</span>`
                  : `<span class="badge" style="margin-left:6px; background:${totalClaimed >= needed ? "#1e3a8a" : "#334155"}; color:#e2e8f0;">${totalClaimed} / ${needed} claimed</span>`
                }<br>
                <span style="font-size:0.75rem; color:#94a3b8;">
                  ${isBought
                    ? `Paid by ${shortName(g.purchased_by)} • Added to Split tab`
                    : (breakdown ? `Claimed by: ${breakdown}` : `Added by ${shortName(g.added_by)} • Unclaimed`)
                  }
                </span>
              </div>
              ${canModify ? `
                <div style="display:flex; gap:6px;">
                  ${!isBought ? `<button onclick="startEditGrocery(${g.id})" style="width:auto; margin:0; padding:4px 8px; background:#334155; color:#e2e8f0; font-size:0.8rem;">✏️</button>` : ""}
                  <button onclick="deleteGroceryItem(${g.id}, '${g.item.replace(/'/g, "\\'")}')" style="width:auto; margin:0; padding:4px 8px; background:#7f1d1d; color:#fca5a5; font-size:0.8rem;">×</button>
                </div>
              ` : ""}
            </div>

            ${!isBought ? `
              <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; background:#0f172a; padding:6px 10px; border-radius:8px; border:1px solid #334155;">
                <div style="display:flex; align-items:center; gap:6px;">
                  <span style="font-size:0.8rem; color:#94a3b8;">I'll get:</span>
                  <input type="number" id="groc-claim-input-${g.id}" min="0" value="${myClaim}" style="width:58px; margin:0; padding:4px 6px; text-align:center;">
                  <button onclick="claimGroceryItem(${g.id})" style="width:auto; margin:0; padding:5px 10px; font-size:0.8rem; background:#334155;">
                    ${myClaim > 0 ? "Update" : "Claim"}
                  </button>
                </div>
                <button onclick="markGroceryPaid(${g.id}, '${g.item.replace(/'/g, "\\'")}')" 
                        style="width:auto; margin:0; padding:5px 10px; font-size:0.8rem; background:#15803d; color:#fff;">
                  Paid & Add to 💰 Split
                </button>
              </div>
            ` : ""}
          </div>
        `;
      }).join("")
    : `<p style="margin-top:6px;">No grocery items added yet.</p>`
  );

    //Schedule
    const allEvents = data.schedule || [];
    const satEvents = allEvents.filter(s => (s.day || "").toLowerCase().includes("saturday"));
    const sunEvents = allEvents.filter(s => (s.day || "").toLowerCase().includes("sunday"));

     const renderEventCards = (events) => events.length
        ? events.map(s => `
            <div class="card">
                <span class="badge">${s.event_time}</span>
                <h3 style="margin-top:6px; border:none; padding:0;">${s.title}</h3>
                <p><strong>Location:</strong> ${s.location || "IMS"}</p>
                <p>${s.notes || ""}</p>
            </div>
      `).join("")
    : `<div class="card"><p>No events scheduled yet.</p></div>`;

    setHTML("schedule-list", `
        <div class="schedule-columns">
            <div class="schedule-col">
                <h3>🏎️ Saturday, May 29th, 2027</h3>
                ${renderEventCards(satEvents)}
            </div>
            <div class="schedule-col">
                <h3>🏁 Sunday, May 30th, 2027</h3>
                ${renderEventCards(sunEvents)}
            </div>
        </div>
    `);

    const renderAvatar = (f) => {
        const initials = (f.name || "?")
            .split(" ")
            .map(part => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();
        const pos = f.photo_position || "50% 20%";
        

        if (f.photo_url) {
      return `<img src="${f.photo_url}" alt="${f.name}" class="crew-avatar" style="object-position: ${pos};" onerror="this.outerHTML='<div class=\\'crew-avatar-fallback\\'>${initials}</div>'">`;
    }
    return `<div class="crew-avatar-fallback">${initials}</div>`;
  };

    // Highlight current user at top of Crew tab
    const myInfo = friends.find(f => f.name === currentUser);
    setHTML("my-seat-card", myInfo ? `
      <div class="card highlight-card" onclick="openCrewProfile(${myInfo.id})" style="cursor:pointer;">
        <div class="crew-header">
          ${renderAvatar(myInfo)}
          <div style="flex:1; display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <h3>My Info <span style="font-size:0.75rem; color:#94a3b8; font-weight:normal;">(Tap to view/edit)</span></h3>
              <p style="color:#fff;margin-top:4px;"><strong>🏎️ </strong> ${myInfo.favorite_driver || "Driver TBD"}</p>
              <p style="color:#fff;"><strong>🛞 </strong> ${myInfo.favorite_team || "Team TBD"}</p>
            </div>
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:6px; flex-shrink:0;">
              <span class="badge">Year: ${myInfo.tenure}</span>
              ${myInfo.venmo_handle ? `
                <a href="${venmoLink(myInfo.venmo_handle)}" target="_blank" rel="noopener" onclick="event.stopPropagation();"
                   style="background:#008CFF; color:#fff; padding:4px 8px; border-radius:6px; font-size:0.75rem; font-weight:600; text-decoration:none;">
                  💸 Venmo
                </a>
              ` : ""}
            </div>
          </div>
        </div>
      </div>
    ` : "");

    // Full Crew List (Clickable cards)
    setHTML("crew-list", friends.map(f => `
      <div class="card" onclick="openCrewProfile(${f.id})" style="cursor:pointer; ${f.name === currentUser ? "border-color: var(--accent);" : ""}">
        <div class="crew-header">
          ${renderAvatar(f)}
          <div style="flex:1; display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <div style="font-weight:700; font-size:1rem;">
                ${f.name}${getDriverCarPill(f.favorite_driver)}
            </div>
              <p style="margin-top:4px;">🏎️ ${f.favorite_driver || "Driver TBD"}</p>
              <p style="margin-top:2px;">🛞 ${f.favorite_team || "Team TBD"}</p>
            </div>
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:6px; flex-shrink:0;">
              <span class="badge">Year: ${f.tenure}</span>
              ${f.venmo_handle ? `
                <a href="${venmoLink(f.venmo_handle)}" target="_blank" rel="noopener" onclick="event.stopPropagation();"
                   style="background:#008CFF; color:#fff; padding:4px 8px; border-radius:6px; font-size:0.75rem; font-weight:600; text-decoration:none;">
                  💸 Venmo
                </a>
              ` : ""}
            </div>
          </div>
        </div>
      </div>
    `).join(""));

    // Split Summary & Personal Balance Highlight
    if (data.split) {
      const totalEl = document.getElementById("exp-total");
      const shareEl = document.getElementById("exp-share");
      if (totalEl) totalEl.textContent = `$${formatMoney(data.split.total)}`;
      if (shareEl) shareEl.textContent = `$${formatMoney(data.split.per_person)}`;

      const settles = data.split.settlements || [];
      const myBal = (data.split.balances || []).find(b => b.name === currentUser);

      if (myBal) {
        const myOwed = settles.filter(s => s.from === currentUser);
        const owedToMe = settles.filter(s => s.to === currentUser);
        let actionHTML = `<p style="color:#86efac;margin-top:6px;">✅ You are all settled up!</p>`;

        if (myOwed.length) {
          actionHTML = myOwed.map(s => {
            const recipient = friends.find(f => f.name === s.to);
            const payUrl = recipient && recipient.venmo_handle
            ? venmoLink(recipient.venmo_handle, s.amount, "Indy 500 Crew")
            : "";
            return `
            <div class="row" style="margin-top:6px; padding:6px 0;">
                <span class="neg">👉 You owe <strong>${shortName(s.to)}</strong> $${formatMoney(s.amount)}</span>
                <div style="display:flex; gap:6px; margin-left:auto;">
                ${payUrl ? `
                  <a href="${payUrl}" target="_blank" rel="noopener" 
                     style="background:#008CFF; color:#fff; padding:5px 10px; border-radius:6px; font-size:0.8rem; font-weight:600; text-decoration:none;">
                    Pay via Venmo
                  </a>
                ` : ""}
                <button type="button"
                    onclick="markSettlementPaid('${s.from}', '${s.to}', ${Number(s.amount).toFixed(2)})"
                    style="width:auto; margin:0; background:#16a34a; color:#fff; padding:5px 10px; border-radius:6px; font-size:0.8rem; font-weight:600;">
                    Mark Paid ✓
                  </button>
              </div>
            </div>
        `;
          }).join("");
        } else if (owedToMe.length) {
          actionHTML = owedToMe.map(s => `
            <div class="row" style="margin-top:6px; padding:6px 0;">
              <span class="pos">💵 <strong>${shortName(s.from)}</strong> owes you $${formatMoney(s.amount)}</span>
              <button onclick="markSettlementPaid('${s.from.replace(/'/g, "\\'")}', '${s.to.replace(/'/g, "\\'")}', ${s.amount})"
                      style="width:auto; margin:0; padding:4px 10px; background:#15803d; color:#fff; font-size:0.8rem;">
                Mark Paid ✓
              </button>
            </div>
          `).join("");
        }

        const netClass = myBal.net >= 0 ? "pos" : "neg";
        const netLabel = myBal.net >= 0 ? `+$${formatMoney(myBal.net)} (Owed to you)` 
        : `-$${formatMoney(Math.abs(myBal.net))} (You owe)`;

        setHTML("my-balance-card", `
          <h3>💳 My Tab</h3>
          <div class="row"><span>Total Paid</span><strong>$${formatMoney(myBal.paid)}</strong></div>
          <div class="row"><span>Net Balance</span><span class="${netClass}">${netLabel}</span></div>
          ${actionHTML}
        `);
      }

      setHTML("settlement-list", settles.length
      ? settles.map(s => {
          const canConfirm = s.to === currentUser || currentUser === ADMIN_NAME;
          return `
            <div class="row">
              <span><strong>${shortName(s.from)}</strong> owes <strong>${shortName(s.to)}</strong></span>
              <div style="display:flex; align-items:center; gap:8px;">
                <span class="pos">$${formatMoney(s.amount)}</span>
                ${canConfirm ? `
                  <button onclick="markSettlementPaid('${s.from.replace(/'/g, "\\'")}', '${s.to.replace(/'/g, "\\'")}', ${s.amount})"
                          style="width:auto; margin:0; padding:4px 8px; background:#15803d; color:#fff; font-size:0.75rem;">
                    Paid ✓
                  </button>
                ` : ""}
              </div>
            </div>
          `;
        }).join("")
      : "<p>Everyone is settled up!</p>");
    }

    // Expenses with Edit and Delete buttons
    setHTML("expense-list", (data.expenses || []).map(e => {
    const owner = e.created_by || e.paid_by;
    const canModify = owner === currentUser || currentUser === ADMIN_NAME;

    return `
      <div class="row">
        <div>
          <strong>${e.item}</strong><br>
          <span style="font-size:0.75rem;color:#94a3b8;">
            Paid by ${shortName(e.paid_by)}${e.created_by && e.created_by !== e.paid_by ? ` • Added by ${shortName(e.created_by)}` : ""}
          </span>
        </div>
        <div style="display:flex; align-items:center; gap:6px;">
          <strong>$${formatMoney(e.amount)}</strong>
          ${canModify ? `
            <button onclick="startEditExpense(${e.id})" style="width:auto; margin:0; padding:4px 8px; background:#334155; color:#e2e8f0; font-size:0.8rem;">✏️</button>
            <button onclick="deleteExpense(${e.id}, '${e.item.replace(/'/g, "\\'")}')" style="width:auto; margin:0; padding:4px 8px; background:#7f1d1d; color:#fca5a5; font-size:0.8rem;">×</button>
          ` : ""}
        </div>
      </div>
    `;
  }).join(""));

    const payments = data.payments || [];
    setHTML("payment-history-list", payments.length
        ? payments.map(p => {
            const canUndo = p.to_person === currentUser || currentUser === ADMIN_NAME;
            return `
                <div class="row">
                    <div>
                        <span><strong>${shortName(p.from_person)}</strong> paid <strong>${shortName(p.to_person)}</strong></span>
                    </div>
                <div style="display:flex; align-items:center; gap:8px;">
                    <strong class="pos">$${formatMoney(p.amount)}</strong>
                    ${canUndo ? `
                        <button onclick="undoPayment(${p.id}, '${p.from_person.replace(/'/g, "\\'")}', ${p.amount})" 
                            title="Undo payment"
                            style="width:auto; margin:0; padding:4px 8px; background:#7f1d1d; color:#fca5a5; font-size:0.75rem;">
                            Undo
                        </button>
                    ` : ""}
                </div>
                </div>
            `;
        }).join("")
        : `<p>No settled payments recorded yet.</p>`
    );
  }

  async function submitPin() {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return lockAppUI("Session expired. Enter PIN.");

    const author = document.getElementById("pin-author").value;
    const note = document.getElementById("pin-note").value;
    if (!note) return alert("Enter a note first.");

    const res = await fetch(`${API_BASE}/api/pins`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Session-Token": token },
      body: JSON.stringify({ author, note })
    });

    if (res.status === 401) return lockAppUI("❌ Wrong PIN — try again.");
    document.getElementById("pin-note").value = "";
    loadTripData();
  }

// --- EXPENSE FORM TOGGLE & EDIT ---
function toggleExpenseForm(show) {
  const fields = document.getElementById("exp-form-fields");
  const toggleBtn = document.getElementById("exp-toggle-btn");
  if (fields) fields.style.display = show ? "block" : "none";
  if (toggleBtn) toggleBtn.style.display = show ? "none" : "inline-block";

  if (show) {
    populatePaidByDropdown();
    const input = document.getElementById("exp-item");
    if (input) input.focus();
  }
}
  
  function startEditExpense(id) {
    if (!cachedTripData || !cachedTripData.expenses) return;
    const exp = cachedTripData.expenses.find(e => e.id === id);
    if (!exp) return;

    editingExpenseId = id;
    document.getElementById("exp-item").value = exp.item;
    document.getElementById("exp-amount").value = formatMoney(exp.amount);
    document.getElementById("exp-paid-by").value = exp.paid_by;

    document.getElementById("exp-form-title").textContent = "✏️ Edit Expense";
    document.getElementById("exp-submit-btn").textContent = "Save Changes";
    document.getElementById("exp-cancel-btn").style.display = "block";
    document.getElementById("expense-form-card").scrollIntoView({ behavior: "smooth" });
    toggleExpenseForm(true);
    populatePaidByDropdown();
  }

  function cancelEditExpense() {
  editingExpenseId = null;
  const itemEl = document.getElementById("exp-item");
  const amountEl = document.getElementById("exp-amount");
  const titleEl = document.getElementById("exp-form-title");
  const submitBtn = document.getElementById("exp-submit-btn");

  if (itemEl) itemEl.value = "";
  if (amountEl) amountEl.value = "";
  if (titleEl) titleEl.textContent = "💸 Expense List";
  if (submitBtn) submitBtn.textContent = "Save Expense";

  toggleExpenseForm(false);
}

  async function submitExpense() {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return lockAppUI("Session expired. Enter PIN.");

    const item = document.getElementById("exp-item").value;
    const rawAmount = document.getElementById("exp-amount").value.replace(/,/g, "");
    const amount = parseFloat(rawAmount);
    const paid_by = document.getElementById("exp-paid-by").value;
    if (!item || isNaN(amount)) return alert("Enter an item and valid amount.");

    const isEditing = editingExpenseId !== null;
    const url = isEditing ? `${API_BASE}/api/expenses/${editingExpenseId}` : `${API_BASE}/api/expenses`;
    const method = isEditing ? "PUT" : "POST";

    const res = await fetch(url, {
      method: method,
      headers: { "Content-Type": "application/json", "X-Session-Token": token },
      body: JSON.stringify({ item, amount, paid_by })
    });

    if (res.status === 401) return lockAppUI("❌ Wrong PIN — try again.");
    cancelEditExpense();
    loadTripData();
  }

  function populatePaidByDropdown() {
  const select = document.getElementById("exp-paid-by");
  if (!select || !cachedTripData) return;

  const roster = cachedTripData.crew || cachedTripData.friends || cachedTripData.members || [];
  if (roster.length === 0) return;

  const previousVal = select.value;
  select.innerHTML = roster
    .map(person => {
      const name = typeof person === "string" ? person : person.name;
      return `<option value="${name}">${name}</option>`;
    })
    .join("");

  if (previousVal && roster.some(p => (p.name || p) === previousVal)) {
    select.value = previousVal;
  } else if (typeof currentUser !== "undefined" && currentUser) {
    select.value = currentUser;
  }
}

async function deleteExpense(id, itemName) {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return lockAppUI("Session expired. Enter PIN.")

    if (!confirm(`Delete "${itemName}" from expenses?`)) return;

    const pin = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return lockAppUI("Session expired. Enter PIN.");

    const res = await fetch(`${API_BASE}/api/expenses/${id}`, {
      method: "DELETE",
      headers: { "X-Session-Token": token }
    });

    if (res.status === 401) return lockAppUI("❌ Wrong PIN — try again.");
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return alert(err.error || "Could not delete expense.");
    }

    await loadTripData();
  }

  //4-Box PIN Auto-Advance and Paste Support
  pinInputs.forEach((input, index) => {
    input.addEventListener("input", () => {
      input.value = input.value.replace(/[^0-9]/g, "");
      if (input.value && index < pinInputs.length - 1) pinInputs[index + 1].focus();

      const fullPin = Array.from(pinInputs).map(i => i.value).join("");
      if (fullPin.length === 4) verifyEmailPin(fullPin);
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !input.value && index > 0) pinInputs[index - 1].focus();
    });

    input.addEventListener("paste", (e) => {
      e.preventDefault();
      const pasted = (e.clipboardData || window.clipboardData).getData("text").replace(/[^0-9]/g, "").slice(0, 4);
      pasted.split("").forEach((char, i) => { if (pinInputs[i]) pinInputs[i].value = char; });
      if (pasted.length === 4) verifyEmailPin(pasted);
    });
  });

async function markSettlementPaid(fromPerson, toPerson, amount) {
  if (!confirm(`Confirm ${fromPerson} paid ${toPerson} $${formatMoney(amount)}?`)) return;

  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return lockAppUI("Session expired.");

  const res = await fetch(`${API_BASE}/api/payments`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Session-Token": token },
    body: JSON.stringify({ from: fromPerson, to: toPerson, amount })
  });

  if (res.status === 401) return lockAppUI("Session expired.");
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return alert(err.error || "Could not record payment.");
  }
  loadTripData();
}

async function undoPayment(id, fromPerson, amount) {
  if (!confirm(`Undo $${formatMoney(amount)} payment from ${fromPerson} and restore their balance?`)) return;

  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return lockAppUI("Session expired.");

  const res = await fetch(`${API_BASE}/api/payments/${id}`, {
    method: "DELETE",
    headers: { "X-Session-Token": token }
  });

  if (res.status === 401) return lockAppUI("Session expired.");
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return alert(err.error || "Could not undo payment.");
  }
  loadTripData();
}

//Live Race Weekend Countdown (Saturday, May 29, 2027 at 4:00 PM EDT)
function startRaceCountdown() {
    const targetDate = new Date("2027-05-29T16:00:00-04:00").getTime();

    function updateTimer() {
        const cdContainer = document.getElementById("race-countdown");
        if (!cdContainer) return;

        const diff = targetDate - Date.now();
        if (diff <= 0) {
            cdContainer.innerHTML = `<div style="grid-column: span 4; padding: 12px; color: #86efac; font-weight: 700; font-size: 1.1rem;">🏎️ IT'S RACE WEEKEND!</div>`;
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const mins = Math.floor((diff / (1000 * 60)) % 60);
        const secs = Math.floor((diff / 1000) % 60);

        document.getElementById("cd-days").textContent = days;
        document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
        document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
        document.getElementById("cd-secs").textContent = String(secs).padStart(2, "0");
    }

    updateTimer();
    setInterval(updateTimer, 1000);
}

startRaceCountdown();

const expAmountInput = document.getElementById("exp-amount");
if (expAmountInput) {
  expAmountInput.addEventListener("input", (e) => {
    // Strip everything except digits and decimal point
    let raw = e.target.value.replace(/[^0-9.]/g, "");
    const parts = raw.split(".");
    // Keep only one decimal point and max 2 decimal places
    if (parts.length > 2) raw = parts[0] + "." + parts.slice(1).join("");
    if (parts[1] && parts[1].length > 2) {
      raw = parts[0] + "." + parts[1].slice(0, 2);
    }

    const [intPart, decPart] = raw.split(".");
    const formattedInt = intPart ? Number(intPart).toLocaleString("en-US") : "";
    e.target.value = decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
  });

  expAmountInput.addEventListener("blur", (e) => {
    const cleanVal = parseFloat(e.target.value.replace(/,/g, ""));
    if (!isNaN(cleanVal)) {
      e.target.value = formatMoney(cleanVal);
    }
  });
}



// --- PACKING FORM TOGGLE & EDIT ---
function togglePackingForm(show) {
  const fields = document.getElementById("pack-form-fields");
  const toggleBtn = document.getElementById("pack-toggle-btn");
  if (fields) fields.style.display = show ? "block" : "none";
  if (toggleBtn) toggleBtn.style.display = show ? "none" : "inline-block";
  if (show) {
    const input = document.getElementById("pack-item");
    if (input) input.focus();
  }
}

function startEditPacking(id) {
  if (!cachedTripData || !cachedTripData.packing_items) return;
  const itemObj = cachedTripData.packing_items.find(p => p.id === id);
  if (!itemObj) return;

  editingPackingId = id;
  document.getElementById("pack-item").value = itemObj.item;
  document.getElementById("pack-qty-needed").value = itemObj.qty_needed || 1;
  document.getElementById("pack-initial-claim-wrap").style.display = "none";

  document.getElementById("pack-form-title").textContent = "✏️ Edit Item";
  document.getElementById("pack-submit-btn").textContent = "Save Changes";
  togglePackingForm(true);
  document.getElementById("pack-form-fields").scrollIntoView({ behavior: "smooth" });
}

function cancelEditPacking() {
  editingPackingId = null;
  document.getElementById("pack-item").value = "";
  document.getElementById("pack-qty-needed").value = "1";
  document.getElementById("pack-initial-claim-wrap").style.display = "block";
  document.getElementById("pack-initial-claim").value = "1";
  document.getElementById("pack-form-title").textContent = "🎒 Packing List";
  document.getElementById("pack-submit-btn").textContent = "+ Add to List";
  togglePackingForm(false);
}

async function submitPackingItem() {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return lockAppUI("Session expired.");

  const item = document.getElementById("pack-item").value.trim();
  const qty_needed = parseInt(document.getElementById("pack-qty-needed").value, 10) || 1;
  const initial_claim = parseInt(document.getElementById("pack-initial-claim").value, 10) || 0;
  if (!item) return alert("Enter an item first.");

  const isEditing = editingPackingId !== null;
  const url = isEditing ? `${API_BASE}/api/packing/${editingPackingId}` : `${API_BASE}/api/packing`;
  const method = isEditing ? "PUT" : "POST";

  const res = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json", "X-Session-Token": token },
    body: JSON.stringify({ item, qty_needed, initial_claim })
  });

  if (res.status === 401) return lockAppUI("Session expired.");
  cancelEditPacking();
  loadTripData();
}

async function claimPackingItem(id) {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return lockAppUI("Session expired.");

  const qty = parseInt(document.getElementById(`claim-input-${id}`).value, 10) || 0;
  const res = await fetch(`${API_BASE}/api/packing/${id}/claim`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Session-Token": token },
    body: JSON.stringify({ qty })
  });

  if (res.status === 401) return lockAppUI("Session expired.");
  loadTripData();
}

function openCrewProfile(friendId) {
    if (!cachedTripData || !cachedTripData.friends) return;

    // 1. Define `person` FIRST
    const roster = cachedTripData.friends || cachedTripData.crew || [];
    const person = roster.find(f => f.id === friendId);
    if (!person) return;

    // 2. Now `person.name` is safe to use
    const allExpenses = cachedTripData.expenses || [];
    const personExpenses = allExpenses.filter(exp => exp.paid_by === person.name);
    const totalPaid = personExpenses.reduce((sum, exp) => sum + (parseFloat(exp.amount) || 0), 0);

    const currentUser = localStorage.getItem(USER_STORAGE_KEY);
    const canEdit = person.name === currentUser || currentUser === ADMIN_NAME;

  // Gather items this person claimed on the packing list
  const myClaims = (cachedTripData.packing_items || [])
    .filter(p => p.claims && p.claims[person.name] > 0)
    .map(p => `${p.item} (${p.claims[person.name]})`);

  // Gather this person's expense balance
  const bal = (cachedTripData.split?.balances || []).find(b => b.name === person.name);

  const initials = (person.name || "?").split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
  const pos = person.photo_position || "50% 20%";
  const avatarHTML = person.photo_url
    ? `<img src="${person.photo_url}" alt="${person.name}" style="width:96px; height:96px; border-radius:50%; object-fit:cover; object-position:${pos}; border:3px solid var(--accent); margin:0 auto 12px; display:block;" onerror="this.style.display='none'">`
    : `<div style="width:96px; height:96px; border-radius:50%; background:#334155; color:#fff; font-size:2rem; font-weight:800; display:flex; align-items:center; justify-content:center; margin:0 auto 12px; border:3px solid var(--accent);">${initials}</div>`;

  document.getElementById("profile-detail-content").innerHTML = `
    <div class="card" style="text-align:center;">
      ${avatarHTML}
      <h2 style="margin-bottom:4px;">${person.name}</h2>
      <span class="badge">Indy 500 Year: ${person.tenure || "1"}</span>
      ${person.bio ? `<p style="color:#e2e8f0; margin-top:10px; font-style:italic;">"${person.bio}"</p>` : ""}

      <div style="display:flex; gap:8px; justify-content:center; margin-top:14px;">
        ${person.venmo_handle ? `
          <a href="${venmoLink(person.venmo_handle)}" target="_blank" rel="noopener" 
             style="background:#008CFF; color:#fff; padding:8px 14px; border-radius:8px; font-size:0.85rem; font-weight:600; text-decoration:none;">
            💸 Venmo (@${person.venmo_handle.replace(/^@+/, "")})
          </a>
        ` : ""}
        ${person.phone ? `
          <a href="tel:${person.phone}" 
             style="background:#334155; color:#fff; padding:8px 14px; border-radius:8px; font-size:0.85rem; font-weight:600; text-decoration:none;">
            📞 Call / Text
          </a>
        ` : ""}
      </div>
      ${getDriverCarBadge(person.favorite_driver)}
    </div>

    <div class="card">
      <h3>🏎️ Stats</h3>
      <div class="row"><span>First Race Attended</span><strong>${person.first_year_attended || "TBD"}</strong></div>
      <div class="row"><span>Favorite Driver</span><strong>${person.favorite_driver || "TBD"}</strong></div>
      <div class="row"><span>Favorite Team</span><strong>${person.favorite_team || "TBD"}</strong></div>

    </div>

    <div class="card">
      <h3>🎒 Bringing to the Track (${myClaims.length})</h3>
      <p style="margin-top:6px;">${myClaims.length ? myClaims.join(" • ") : "Nothing claimed on the checklist yet."}</p>
    </div>

    <div class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
          <h3 style="margin:0;">💰 Expenses Paid (${personExpenses.length})</h3>
          <span style="font-weight:700; color:#38bdf8;">$${totalPaid.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        </div>
        ${personExpenses.length === 0
          ? `<p style="color:#94a3b8; font-size:0.9rem; margin:0;">No expenses logged yet.</p>`
          : personExpenses.map(exp => `
              <div style="display:flex; justify-content:space-between; align-items:center; padding:8px 0; border-bottom:1px solid #334155;">
                <div>
                  <div style="font-weight:600;">${exp.item}</div>
                  ${exp.created_at ? `<div style="font-size:0.75rem; color:#94a3b8;">${new Date(exp.created_at).toLocaleDateString()}</div>` : ""}
                </div>
                <div style="font-weight:600; color:#f8fafc;">$${(parseFloat(exp.amount) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </div>
            `).join("")
        }
      </div>

    ${canEdit ? `
        <button type="button" id="prof-edit-toggle-btn" onclick="toggleProfileEdit(true)" style="margin-bottom:12px;">
        ✏️ Edit ${person.name === currentUser ? "My" : person.name + "'s"} Profile
        </button>

      <div class="card" id="prof-edit-card" style="display: none;">
        <h3>✏️ Edit ${person.name === currentUser ? "My" : person.name + "'s"} Profile</h3>
        <label style="font-size:0.75rem; color:#94a3b8;">Favorite Driver</label>
        <select id="prof-driver" onchange="syncTeamFromDriver(this.value)">
          ${buildDriverSelectOptions(person.favorite_driver)}
        </select>

        <label style="font-size:0.75rem; color:#94a3b8;">Favorite Team</label>
        <select id="prof-team">
          ${buildTeamSelectOptions(person.favorite_team)}
        </select>

        <label style="font-size:0.75rem; color:#94a3b8;">Venmo Handle (no @)</label>
        <input type="text" id="prof-venmo" value="${person.venmo_handle || ""}" placeholder="e.g., Zach-Whitehead">
        
        <button type="button" onclick="saveCrewProfile(${person.id})">Save Profile</button>
        <button type="button" onclick="toggleProfileEdit(false)" style="background:#334155;">Cancel</button>
      </div>
    ` : ""}
  `;

  document.getElementById("crew-directory-view").style.display = "none";
  document.getElementById("crew-profile-view").style.display = "block";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function closeCrewProfile() {
  document.getElementById("crew-profile-view").style.display = "none";
  document.getElementById("crew-directory-view").style.display = "block";
}

async function saveCrewProfile(friendId) {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return lockAppUI();
    
  const getVal = (id) => {
    const el = document.getElementById(id);
    return el ? el.value.trim() : "";
  };

  const payload = {
    favorite_driver: getVal("prof-driver"),
    favorite_team: getVal("prof-team"),
    venmo_handle: getVal("prof-venmo").replace(/^@/, "")
  };

  const res = await fetch(`${API_BASE}/api/friends/${friendId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", "X-Session-Token": token },
    body: JSON.stringify(payload)
  });

  if (res.status === 401) return lockAppUI("Session expired.");
  if (!res.ok) return alert("Could not save profile.");

  alert("Profile updated!");
  await loadTripData();
  openCrewProfile(friendId);
}

function toggleProfileEdit(show) {
  const card = document.getElementById("prof-edit-card");
  const toggleBtn = document.getElementById("prof-edit-toggle-btn");
  if (card) card.style.display = show ? "block" : "none";
  if (toggleBtn) toggleBtn.style.display = show ? "none" : "block";
  if (show) {
    const input = document.getElementById("prof-driver");
    if (input) input.focus();
  }
}

loadTripData();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(err => console.error("SW error:", err));
}

// --- GROCERY FORM TOGGLE & EDIT ---
function toggleGroceryForm(show) {
  const fields = document.getElementById("groc-form-fields");
  const headerActions = document.getElementById("groc-header-actions");
  if (fields) fields.style.display = show ? "block" : "none";
  if (headerActions) headerActions.style.display = show ? "none" : "flex";
  if (show) {
    const input = document.getElementById("groc-item");
    if (input) input.focus();
  }
}

function startEditGrocery(id) {
  if (!cachedTripData || !cachedTripData.grocery_items) return;
  const gObj = cachedTripData.grocery_items.find(g => g.id === id);
  if (!gObj) return;

  editingGroceryId = id;
  document.getElementById("groc-item").value = gObj.item;
  document.getElementById("groc-qty-needed").value = gObj.qty_needed || 1;
  document.getElementById("groc-initial-claim-wrap").style.display = "none";

  document.getElementById("groc-form-title").textContent = "✏️ Edit Grocery Item";
  document.getElementById("groc-submit-btn").textContent = "Save Changes";
  toggleGroceryForm(true);
  document.getElementById("groc-form-fields").scrollIntoView({ behavior: "smooth" });
}

function cancelEditGrocery() {
  editingGroceryId = null;
  document.getElementById("groc-item").value = "";
  document.getElementById("groc-qty-needed").value = "1";
  document.getElementById("groc-initial-claim-wrap").style.display = "block";
  document.getElementById("groc-initial-claim").value = "0";
  document.getElementById("groc-form-title").textContent = "🛒 Grocery List";
  document.getElementById("groc-submit-btn").textContent = "Save to Grocery List";
  toggleGroceryForm(false);
}

async function submitGroceryItem() {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return lockAppUI("Session expired.");

  const item = document.getElementById("groc-item").value.trim();
  const qty_needed = parseInt(document.getElementById("groc-qty-needed").value, 10) || 1;
  const initial_claim = parseInt(document.getElementById("groc-initial-claim").value, 10) || 0;
  if (!item) return alert("Enter a grocery item first.");

  const isEditing = editingGroceryId !== null;
  const url = isEditing ? `${API_BASE}/api/groceries/${editingGroceryId}` : `${API_BASE}/api/groceries`;
  const method = isEditing ? "PUT" : "POST";

  const res = await fetch(url, {
    method: method,
    headers: { "Content-Type": "application/json", "X-Session-Token": token },
    body: JSON.stringify({ item, qty_needed, initial_claim })
  });

  if (res.status === 401) return lockAppUI("Session expired.");
  cancelEditGrocery();
  loadTripData();
}

async function claimGroceryItem(id) {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return lockAppUI("Session expired.");

  const qty = parseInt(document.getElementById(`groc-claim-input-${id}`).value, 10) || 0;
  const res = await fetch(`${API_BASE}/api/groceries/${id}/claim`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Session-Token": token },
    body: JSON.stringify({ qty })
  });

  if (res.status === 401) return lockAppUI("Session expired.");
  loadTripData();
}

async function markGroceryPaid(id, itemName) {
  const input = prompt(`How much did you pay for "${itemName}"?`);
  if (input === null) return;

  const amount = parseFloat(input.replace(/[$,]/g, ""));
  if (isNaN(amount) || amount <= 0) return alert("Please enter a valid dollar amount greater than $0.");

  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return lockAppUI("Session expired.");

  const res = await fetch(`${API_BASE}/api/groceries/${id}/purchase`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Session-Token": token },
    body: JSON.stringify({ amount })
  });

  if (res.status === 401) return lockAppUI("Session expired.");
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return alert(err.error || "Could not mark item as paid.");
  }

  alert(`Marked "${itemName}" as bought ($${formatMoney(amount)}) and added to your Split tab!`);
  loadTripData();
}

async function deleteGroceryItem(id, itemName) {
  if (!confirm(`Remove "${itemName}" from the grocery list?`)) return;

  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!token) return lockAppUI("Session expired.");

  const res = await fetch(`${API_BASE}/api/groceries/${id}`, {
    method: "DELETE",
    headers: { "X-Session-Token": token }
  });

  if (res.status === 401) return lockAppUI("Session expired.");
  loadTripData();
}

// --- EXPENSE PAID BY DROPDOWN ---
function populatePaidByDropdown() {
  const select = document.getElementById("exp-paid-by");
  if (!select || !cachedTripData) return;

  const roster = cachedTripData.crew || cachedTripData.friends || cachedTripData.members || [];
  if (roster.length === 0) return;

  const previousVal = select.value;
  select.innerHTML = roster
    .map(person => {
      const name = typeof person === "string" ? person : person.name;
      return `<option value="${name}">${name}</option>`;
    })
    .join("");

  if (previousVal && roster.some(p => (p.name || p) === previousVal)) {
    select.value = previousVal;
  } else if (typeof currentUser !== "undefined" && currentUser) {
    select.value = currentUser;
  }
}

async function exportGroceryList() {
  const items = (cachedTripData && (cachedTripData.grocery_items || cachedTripData.groceries)) || [];
  if (!items.length) return alert("Grocery list is empty!");

  const lines = items.map(g => {
    const qty = g.qty_needed || g.quantity || 1;
    const status = g.is_paid ? `✅ Paid (${g.paid_by || "Done"})` : "⬜";
    
    // Format claims if your object stores a claims array or object
    let claimText = "";
    if (Array.isArray(g.claims) && g.claims.length) {
      const summary = g.claims.map(c => `${c.user_name || c.name} x${c.qty}`).join(", ");
      claimText = ` [${summary}]`;
    }

    return `${status} ${g.item} (x${qty})${claimText}`;
  });

  const exportText = `🏁 2027 Grocery List\n\n${lines.join("\n")}`;

  // 1. Use native mobile Share sheet if supported (iOS Safari / Android Chrome)
  if (navigator.share) {
    try {
      await navigator.share({
        title: "Indy 500 Crew Grocery List",
        text: exportText
      });
      return;
    } catch (err) {
      if (err.name === "AbortError") return; // User closed share menu
    }
  }

  // 2. Fallback: Copy straight to clipboard (Desktop or unsupported browsers)
  try {
    await navigator.clipboard.writeText(exportText);
    alert("📋 Grocery list copied to clipboard! Paste it into Notes, Reminders, or Messages.");
  } catch (err) {
    prompt("Copy your grocery list below:", exportText);
  }
}

async function loadImsWeather() {
  const descEl = document.getElementById("ims-weather-desc");
  const metaEl = document.getElementById("ims-weather-meta");
  const tempEl = document.getElementById("ims-weather-temp");
  const feelsEl = document.getElementById("ims-weather-feels");
  const weekEl = document.getElementById("ims-weather-7day");
  if (!descEl || !tempEl) return;

  try {
    const url = "https://api.open-meteo.com/v1/forecast?latitude=39.795017&longitude=-86.234566&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&current=temperature_2m,wind_speed_10m,apparent_temperature&timezone=America%2FNew_York&forecast_days=16&wind_speed_unit=mph&temperature_unit=fahrenheit&precipitation_unit=inch";
    const res = await fetch(url);
    if (!res.ok) throw new Error("Weather fetch failed");
    const data = await res.json();

    const cur = data.current;
    const daily = data.daily;
    const temp = Math.round(cur.temperature_2m);
    const feels = Math.round(cur.apparent_temperature);
    const wind = Math.round(cur.wind_speed_10m);
    const high = Math.round(daily.temperature_2m_max[0]);
    const low = Math.round(daily.temperature_2m_min[0]);
    const rainChance = daily.precipitation_probability_max[0] ?? cur.precipitation_probability ?? 0;

    tempEl.textContent = `${temp}°F`;
    feelsEl.textContent = `Feels ${feels}° • H:${high}° L:${low}°`;
    descEl.textContent = decodeWeatherCode(cur.weather_code);
    metaEl.textContent = `💨 Wind ${wind} mph  •  🌧️ ${rainChance}% rain`;

    if (weekEl && daily.time) {
      weekEl.innerHTML = daily.time.map((dateStr, i) => {
        const d = new Date(`${dateStr}T12:00:00`);
        const dayLabel = i === 0
          ? "Today"
          : d.toLocaleDateString("en-US", { weekday: "short", month: "numeric", day: "numeric" });
        const icon = decodeWeatherIcon(daily.weather_code[i]);
        const dHigh = Math.round(daily.temperature_2m_max[i]);
        const dLow = Math.round(daily.temperature_2m_min[i]);
        const dRain = daily.precipitation_probability_max[i];

        return `
          <div style="display:grid; grid-template-columns: 78px 32px 54px 1fr; align-items:center; padding:5px 0; font-size:0.85rem; border-bottom:1px solid rgba(51,65,85,0.4);">
            <span style="font-weight:${i === 0 ? "700" : "500"}; color:${i === 0 ? "#f8fafc" : "#cbd5e1"};">${dayLabel}</span>
            <span style="text-align:center;">${icon}</span>
            <span style="font-size:0.75rem; color:#38bdf8;">${dRain != null && dRain > 0 ? `💧${dRain}%` : ""}</span>
            <span style="text-align:right; font-variant-numeric:tabular-nums;">
              <strong style="color:#f8fafc;">${dHigh}°</strong> <span style="color:#64748b;">/ ${dLow}°</span>
            </span>
          </div>
        `;
      }).join("");
    }
  } catch (err) {
    console.error("IMS Weather Error:", err);
    descEl.textContent = "Weather unavailable";
    metaEl.textContent = "Check signal to refresh";
  }
}

function decodeWeatherIcon(code) {
  if (code === 0) return "☀️";
  if (code === 1) return "🌤️";
  if (code === 2) return "⛅";
  if (code === 3) return "☁️";
  if (code === 45 || code === 48) return "🌫️";
  if (code >= 51 && code <= 55) return "🌦️";
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return "🌧️";
  if ((code >= 71 && code <= 77) || (code === 85 || code === 86)) return "❄️";
  if (code >= 95) return "⛈️";
  return "🌤️";
}

function decodeWeatherCode(code) {
  const map = {
    0: "☀️ Clear Sky",
    1: "🌤️ Mostly Clear",
    2: "⛅ Partly Cloudy",
    3: "☁️ Overcast",
    45: "🌫️ Foggy",
    48: "🌫️ Depositing Rime Fog",
    51: "🌦️ Light Drizzle",
    53: "🌦️ Drizzle",
    55: "🌧️ Heavy Drizzle",
    61: "🌧️ Light Rain",
    63: "🌧️ Rain",
    65: "🌧️ Heavy Rain",
    71: "🌨️ Light Snow",
    73: "🌨️ Snow",
    75: "❄️ Heavy Snow",
    80: "🌦️ Rain Showers",
    81: "🌧️ Heavy Showers",
    82: "⛈️ Violent Showers",
    95: "⛈️ Thunderstorm",
    96: "⛈️ T-Storm w/ Hail",
    99: "⛈️ Severe T-Storm"
  };
  return map[code] || "🌤️ IMS Track Conditions";
}

function toggleImsForecast() {
  const weekEl = document.getElementById("ims-weather-7day");
  const btn = document.getElementById("ims-weather-toggle-btn");
  if (!weekEl || !btn) return;

  const isHidden = weekEl.style.display === "none";
  weekEl.style.display = isHidden ? "block" : "none";
  btn.textContent = isHidden ? "16-Day Forecast ▴" : "16-Day Forecast ▾";
}
