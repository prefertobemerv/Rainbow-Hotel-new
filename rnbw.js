
/* Rainbow Hotel (HTML-only demo)
   - Stores bookings in localStorage
   - Admin is front-end only
   - For best results, run with a local server (VS Code Live Server).
*/

const STORAGE_KEYS = {
  BOOKINGS: "rnbw_bookings_v2",
  ADMIN: "rnbw_admin_v2",
  PREF_ROOM: "rnbw_pref_room_v1"
};

const ADMIN_USER = "admin";
const ADMIN_PASS = "Rainbow@123";

const ROOMS = [
  {
    id: "Standard",
    room_type: "Standard",
    title: "Standard Room",
    description: "A cozy, colorful room perfect for solo travelers or short stays.",
    price_per_night: 999,
    max_guests: 2,
    amenities: ["Wi‑Fi", "Aircon", "Hot Shower", "TV"]
  },
  {
    id: "Deluxe",
    room_type: "Deluxe",
    title: "Deluxe Room",
    description: "More space and comfort with a vibrant vibe and better view.",
    price_per_night: 1599,
    max_guests: 3,
    amenities: ["Wi‑Fi", "Aircon", "Hot Shower", "Smart TV", "Mini‑fridge"]
  },
  {
    id: "Suite",
    room_type: "Suite",
    title: "Suite",
    description: "Our best experience: separate lounge area and premium amenities.",
    price_per_night: 2599,
    max_guests: 4,
    amenities: ["Wi‑Fi", "Aircon", "Hot Shower", "Smart TV", "Mini‑bar", "Lounge"]
  }
];

function safeGet(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch { return false; }
}

function generateRef() {
  const n = Math.floor(10000 + Math.random() * 90000);
  return "RNBW" + String(n);
}

function todayPlus(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth()+1).padStart(2,"0");
  const dd = String(d.getDate()).padStart(2,"0");
  return `${yyyy}-${mm}-${dd}`;
}

function moneyPHP(n) {
  return "₱" + Number(n).toLocaleString("en-PH");
}

function setPreferredRoom(roomId) {
  safeSet(STORAGE_KEYS.PREF_ROOM, roomId);
}

function getPreferredRoom() {
  return safeGet(STORAGE_KEYS.PREF_ROOM, null);
}

function clearPreferredRoom() {
  try { localStorage.removeItem(STORAGE_KEYS.PREF_ROOM); } catch {}
}

function renderRoomsGrid(gridEl) {
  gridEl.innerHTML = ROOMS.map(r => `
    <div class="room-card">
      <div class="room-image">
        <div class="room-type">${escapeHtml(r.room_type)}</div>
      </div>
      <div class="room-content">
        <div class="room-title">
          <span>${escapeHtml(r.title)}</span>
          <span class="room-price">${moneyPHP(r.price_per_night)}<span>/night</span></span>
        </div>
        <div class="room-description">${escapeHtml(r.description)}</div>
        <div class="room-features">
          ${r.amenities.map(a => `<span class="feature-tag">✨ ${escapeHtml(a)}</span>`).join("")}
        </div>
        <div class="room-details">
          <div class="detail-item">👥 Max: ${r.max_guests}</div>
          <div class="detail-item">🧾 Code: ${escapeHtml(r.id)}</div>
        </div>
        <a href="index.html#booking" class="book-btn" onclick="setPreferredRoom('${escapeAttr(r.id)}')">🛏️ Book This Room</a>
      </div>
    </div>
  `).join("");
}

function bookQuick(e) {
  e.preventDefault();

  const name = document.getElementById("q_name").value.trim();
  const email = document.getElementById("q_email").value.trim();
  const phone = document.getElementById("q_phone").value.trim();
  const guests = parseInt(document.getElementById("q_guests").value, 10);

  if (!name || !email || !phone || !guests) {
    alert("Please fill all fields.");
    return;
  }

  const preferred = getPreferredRoom() || "Standard";
  const room = ROOMS.find(r => r.id === preferred) || ROOMS[0];

  const checkin = todayPlus(1);
  const nights = 3;

  const booking = {
    reference: generateRef(),
    guest_name: name,
    guest_email: email,
    guest_phone: phone,
    guests,
    room_id: room.id,
    room_name: room.title,
    checkin_date: checkin,
    nights,
    total: room.price_per_night * nights,
    booking_status: "pending",
    created_at: new Date().toISOString()
  };

  const bookings = safeGet(STORAGE_KEYS.BOOKINGS, []);
  bookings.unshift(booking);

  if (!safeSet(STORAGE_KEYS.BOOKINGS, bookings)) {
    alert("Storage is blocked in your browser. Try opening with VS Code Live Server.");
    return;
  }

  clearPreferredRoom();
  window.location.href = "booking_success.html?ref=" + encodeURIComponent(booking.reference);
}

function findBooking(ref) {
  const bookings = safeGet(STORAGE_KEYS.BOOKINGS, []);
  return bookings.find(b => String(b.reference).toUpperCase() === String(ref).toUpperCase());
}

function verifyBooking(e) {
  if (e) e.preventDefault();
  const input = document.getElementById("reference");
  const ref = (input ? input.value : "").trim().toUpperCase();
  const box = document.getElementById("resultBox");
  if (!ref) {
    box.innerHTML = `<div class="alert alert-error">⚠️ Please enter a booking reference number.</div>`;
    return;
  }

  const b = findBooking(ref);
  if (!b) {
    box.innerHTML = `<div class="alert alert-error">❌ No booking found for <strong>${escapeHtml(ref)}</strong>.</div>`;
    return;
  }

  const status = b.booking_status || "pending";
  const statusIcon = status === "confirmed" ? "✅" : status === "cancelled" ? "❌" : "⏳";
  const statusClass = status === "confirmed" ? "status-confirmed" : status === "cancelled" ? "status-cancelled" : "status-pending";

  box.innerHTML = `
    <div class="alert alert-success">
      <div class="result-header">
        <h3>${statusIcon} Booking Found!</h3>
        <span class="status-badge ${statusClass}">${escapeHtml(capitalize(status))}</span>
      </div>
      <div class="result-details">
        <div class="detail-row"><span class="detail-label">Reference:</span><span class="detail-value">${escapeHtml(b.reference)}</span></div>
        <div class="detail-row"><span class="detail-label">Guest Name:</span><span class="detail-value">${escapeHtml(b.guest_name)}</span></div>
        <div class="detail-row"><span class="detail-label">Email:</span><span class="detail-value">${escapeHtml(b.guest_email)}</span></div>
        <div class="detail-row"><span class="detail-label">Phone:</span><span class="detail-value">${escapeHtml(b.guest_phone)}</span></div>
        <div class="detail-row"><span class="detail-label">Check-in Date:</span><span class="detail-value">${escapeHtml(formatDate(b.checkin_date))}</span></div>
        <div class="detail-row"><span class="detail-label">Nights:</span><span class="detail-value">${escapeHtml(String(b.nights))}</span></div>
        <div class="detail-row"><span class="detail-label">Guests:</span><span class="detail-value">${escapeHtml(String(b.guests))}</span></div>
        <div class="detail-row"><span class="detail-label">Room:</span><span class="detail-value">${escapeHtml(b.room_name)}</span></div>
        <div class="detail-row"><span class="detail-label">Total:</span><span class="detail-value">${moneyPHP(b.total)}</span></div>
      </div>
      <div style="margin-top:15px; display:flex; gap:10px; flex-wrap:wrap;">
        <button class="nav-btn" style="border:none; cursor:pointer;" onclick="downloadReceipt('${escapeAttr(b.reference)}')">⬇️ Download Receipt</button>
      </div>
    </div>
  `;
}

function downloadReceipt(ref) {
  const b = findBooking(ref);
  if (!b) { alert("Booking not found."); return; }

  const lines = [
    "Rainbow Hotel - Booking Receipt",
    "--------------------------------",
    "Reference: " + b.reference,
    "Guest Name: " + b.guest_name,
    "Email: " + b.guest_email,
    "Phone: " + b.guest_phone,
    "Room: " + b.room_name,
    "Check-in: " + b.checkin_date,
    "Nights: " + b.nights,
    "Guests: " + b.guests,
    "Total: " + moneyPHP(b.total),
    "Status: " + b.booking_status,
    "",
    "Note: HTML-only demo receipt (saved in this browser only)."
  ];
  const blob = new Blob([lines.join("\n")], {type:"text/plain;charset=utf-8"});
  triggerDownload(blob, `receipt_${b.reference}.txt`);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 800);
}

function adminLogin(e) {
  if (e) e.preventDefault();
  const u = document.getElementById("username").value.trim();
  const p = document.getElementById("password").value;
  const msg = document.getElementById("loginMessage");

  if (u === ADMIN_USER && p === ADMIN_PASS) {
    safeSet(STORAGE_KEYS.ADMIN, {ok:true, at:new Date().toISOString()});
    window.location.href = "admin.html";
  } else {
    msg.innerHTML = `<div class="alert alert-error">❌ Invalid username or password.</div>`;
  }
}

function adminLogout() {
  try { localStorage.removeItem(STORAGE_KEYS.ADMIN); } catch {}
  window.location.href = "index.html";
}

function isAdmin() {
  const v = safeGet(STORAGE_KEYS.ADMIN, null);
  return !!(v && v.ok);
}

function loadAdmin() {
  if (!isAdmin()) {
    window.location.href = "login.html";
    return;
  }

  const bookings = safeGet(STORAGE_KEYS.BOOKINGS, []);
  const tbody = document.getElementById("adminBookingsBody");
  const count = document.getElementById("adminCount");
  if (count) count.textContent = String(bookings.length);

  if (!tbody) return;

  if (!bookings.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="padding:20px; text-align:center; color:#666;">No bookings yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = bookings.map(b => `
    <tr>
      <td>${escapeHtml(b.reference)}</td>
      <td>${escapeHtml(b.guest_name)}</td>
      <td>${escapeHtml(b.guest_email)}</td>
      <td>${escapeHtml(b.guest_phone)}</td>
      <td>${escapeHtml(b.room_name)}</td>
      <td>${moneyPHP(b.total)}</td>
    </tr>
  `).join("");
}

function downloadBookingsCSV() {
  if (!isAdmin()) { alert("Admin login required."); return; }
  const bookings = safeGet(STORAGE_KEYS.BOOKINGS, []);
  const header = ["reference","guest_name","guest_email","guest_phone","guests","room_id","room_name","checkin_date","nights","total","booking_status","created_at"];
  const rows = [header.join(",")];
  for (const b of bookings) {
    const row = header.map(k => csvEscape(b[k] ?? "")).join(",");
    rows.push(row);
  }
  const blob = new Blob([rows.join("\n")], {type:"text/csv;charset=utf-8"});
  triggerDownload(blob, "bookings.csv");
}

function csvEscape(v) {
  const s = String(v);
  if (/[,"\n]/.test(s)) return `"${s.replace(/"/g,'""')}"`;
  return s;
}

function formatDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", {year:"numeric", month:"long", day:"2-digit"});
  } catch { return iso; }
}

function capitalize(s){ return String(s).charAt(0).toUpperCase() + String(s).slice(1); }

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}
function escapeAttr(s){ return escapeHtml(s).replace(/"/g,"&quot;"); }

function applyPreferredRoomHint() {
  const pref = getPreferredRoom();
  const el = document.getElementById("preferredRoomHint");
  if (!el) return;
  if (!pref) { el.style.display="none"; return; }
  el.style.display="block";
  el.textContent = "Selected room: " + pref + " (you can book now below)";
}
