// map key items defining campus location and parking categories
const MAP_KEY_ITEMS = [
  { label: "Employee Parking", color: "#B50019", description: "Designated employee parking lots" },
  { label: "Student Parking", color: "#1c7ed6", description: "Designated student parking lots" },
  { label: "Visitor / Faculty Parking", color: "#ffee00", description: "Designated guest parking lots" },
  { label: "Open Parking", color: "#ff9900", description: "Parking open to anyone" }
];

// renders the map key list dynamically into #map-key-list
function renderMapKey() {
  const listEl = document.getElementById("map-key-list");
  if (!listEl) return;

  listEl.innerHTML = "";

  for (const item of MAP_KEY_ITEMS) {
    const li = document.createElement("li");
    li.className = "map-key-item";
    li.innerHTML =
      `<span class="map-key-swatch" style="background-color: ${item.color};" aria-hidden="true"></span>` +
      `<div class="map-key-text">` +
        `<span class="map-key-label">${item.label}</span>` +
        `<span class="map-key-desc">${item.description}</span>` +
      `</div>`;
    listEl.appendChild(li);
  }
}

// switches between embedded google map and static mapCapture.png fallback
function initMapFallback() {
  const iframe = document.getElementById("campus-map-iframe");
  const fallbackImg = document.getElementById("campus-map-fallback");
  const toggleBtn = document.getElementById("map-view-toggle");
  if (!iframe || !fallbackImg || !toggleBtn) return;

  let showingFallback = false;

  // updates visibility and button label for live iframe vs static image
  function setFallbackState(useFallback) {
    showingFallback = useFallback;
    iframe.classList.toggle("d-none", useFallback);
    fallbackImg.classList.toggle("d-none", !useFallback);
    toggleBtn.setAttribute("aria-pressed", String(useFallback));
    toggleBtn.textContent = useFallback
      ? "Show Live Map"
      : "Show Static Map Capture";
  }

  // manual toggle between interactive map and static capture
  toggleBtn.addEventListener("click", () => {
    setFallbackState(!showingFallback);
  });

  // automatically show static map capture when browser goes offline
  window.addEventListener("offline", () => {
    setFallbackState(true);
  });

  // restore live map when connection returns
  window.addEventListener("online", () => {
    setFallbackState(false);
  });

  // start on fallback immediately if browser is already offline
  if (!navigator.onLine) {
    setFallbackState(true);
  }
}

renderMapKey();
initMapFallback();