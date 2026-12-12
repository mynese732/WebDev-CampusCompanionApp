const MAX_DAYS = 14; // caps displayed days at 14
const CALENDAR_ID = "kjash9gr0o1unm393novvqeqek@group.calendar.google.com";
const API_KEY = "AIzaSyBaJjYWYe11VEwrrf2gEETe4O-taG1EACg";

// Known station headers; food text stays grouped underneath
const STATIONS = [
  "GLOBAL - Make Your Own", "GLOBAL INSPIRATIONS", "CLASSIC COMFORTS", "SIZZLE AND SMOKE", "STING FREE BITES", "BREAKFAST BAR", "SWEET STREET", "WAFFLE BAR", "CAFÉ VERDE", "MANGIA", "SOUP"
];

// escape regex characters inside station names
const STATION_REGEX = new RegExp(
  `(${STATIONS.map((s) =>
    s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  ).join("|")})`,
  "gi"
);

// splits event description into { station, text } blocks and cleans up whitespace
function parseMenu(raw) {
  const clean = (raw || "").replace(/\s+/g, " ").trim();
  if (!clean) {
    return [{ station: "Menu", text: "Menu Not Planned Yet." }];
  }

  const blocks = [];
  let current = "General";

  // Alternate pieces match station names or menu text
  for (const chunk of clean.split(STATION_REGEX)) {
    const text = chunk.trim();
    if (!text) continue;
    const match = STATIONS.find(
      (s) => s.toLowerCase() === text.toLowerCase()
    );
    if (match) current = match; // Switch active station
    else blocks.push({ station: current, text }); // Save items
  }
  return blocks;
}

// formatting for start/end times for display under the meal title
function getTimeLabel(ev) {
  if (!ev.start?.dateTime) return "All Day";
  const opts = { hour: "numeric", minute: "2-digit" };
  const s = new Date(ev.start.dateTime)
    .toLocaleTimeString([], opts);
  const e = ev.end?.dateTime
    ? ` - ${new Date(ev.end.dateTime)
        .toLocaleTimeString([], opts)}`
    : "";
  return s + e;
}

// closes all expanded meal cards in the container and resets their toggle buttons
function resetMeals(root) {
  root.querySelectorAll(".dining-details").forEach((d) =>
    d.classList.add("d-none")
  );
  root.querySelectorAll(".dining-meal-toggle").forEach((b) => {
    b.setAttribute("aria-expanded", "false");
    b.querySelector(".toggle-icon").textContent = "+";
  });
}

// creates and listens for one clickable meal card for a calendar event and fills in the details panel with station and menu items
function buildMealCard(ev, root) {
  const col = document.createElement("div");
  col.className = "col-12 col-md-6";

  // Build station sections inside hidden details panel
  const stationsHtml = parseMenu(ev.description)
    .map(
      (b) =>
        `<div class="dining-station-title">${b.station}</div>` +
        `<ul class="dining-station-list"><li>` +
        `${b.text}</li></ul>`
    )
    .join("");

  col.innerHTML =
    `<div class="dining-meal-card">` +
    `<button type="button" class="dining-meal-toggle"` +
    ` aria-expanded="false">` +
    `<span class="h5 mb-0">${ev.summary || "Meal"}</span>` +
    `<span class="toggle-icon" aria-hidden="true">+` +
    `</span></button>` +
    `<p class="dining-card-meta mt-1 mb-0">` +
    `${getTimeLabel(ev)}</p>` +
    `<div class="dining-details d-none">${stationsHtml}` +
    `</div></div>`;

  const btn = col.querySelector(".dining-meal-toggle");
  const details = col.querySelector(".dining-details");
  const icon = col.querySelector(".toggle-icon");

  // Allow only one meal card to stay open at a time
  btn.addEventListener("click", () => {
    const open = details.classList.contains("d-none");
    resetMeals(root);
    if (open) {
      details.classList.remove("d-none");
      btn.setAttribute("aria-expanded", "true");
      icon.textContent = "−";
    }
  });
  return col;
}

// builds a local YYYY-MM-DD key so time zone shifts do not split a day
function getLocalDayKey(dateObj) { 
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0"); 
  return `${year}-${month}-${day}`; 
} 

// group events by local date (up to MAX_DAYS) and render sections with title and menu items/stations
function renderDays(root, events) {
  const map = new Map();

  for (const ev of events) {
    const raw = ev.start?.dateTime || ev.start?.date;
    if (!raw) continue;
    const d = new Date(raw);
    const key = getLocalDayKey(d); // uses local date instead of UTC

    // Stop adding new days once MAX_DAYS is reached
    if (!map.has(key) && map.size >= MAX_DAYS) continue;
    if (!map.has(key)) {
      map.set(key, {
        label: d.toLocaleDateString([], {
          weekday: "short", month: "short", day: "numeric"
        }),
        meals: []
      });
    }
    map.get(key).meals.push(ev);
  }

  root.innerHTML = "";
  for (const day of map.values()) {
    const wrap = document.createElement("div");
    wrap.className = "col-12 mb-4";
    wrap.innerHTML =
      `<h2 class="dining-day-heading">${day.label}</h2>` +
      `<div class="row g-4 dining-meals-row"></div>`;

    const row = wrap.querySelector(".dining-meals-row");
    for (const ev of day.meals) {
      row.appendChild(buildMealCard(ev, root));
    }
    root.appendChild(wrap);
  }
}

// API fetches live Google Calendar events, falling back on error/empty. builds the menu cards and details for each meal in the next 14 days
async function loadDiningMenu() {
  const root = document.getElementById("menu-container");
  if (!root) return;

  const now = encodeURIComponent(new Date().toISOString());
  const url = "https://www.googleapis.com/calendar/v3/calendars/" + `${encodeURIComponent(CALENDAR_ID)}/events?key=${API_KEY}` + `&orderBy=startTime&singleEvents=true&timeMin=${now}` + "&maxResults=60";

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!data.items?.length) throw new Error("No events");
    renderDays(root, data.items);
  } catch (err) {
    console.warn("Using sample dining schedule:", err);
    renderDays(root, [
      {
        summary: "Brunch",
        start: { dateTime: "2026-11-29T10:30:00-05:00" },
        end: { dateTime: "2026-11-29T14:00:00-05:00" },
        description:
          "Salad Bar Deli Bar WAFFLE BAR Malted Waffles " +
          "CLASSIC COMFORTS Green Fried Tomatoes Biscuits"
      },
      {
        summary: "Dinner",
        start: { dateTime: "2026-11-29T16:30:00-05:00" },
        end: { dateTime: "2026-11-29T19:00:00-05:00" },
        description: "SOUP Chicken Noodle SWEET STREET Cookies"
      }
    ]);
  }
}

loadDiningMenu();