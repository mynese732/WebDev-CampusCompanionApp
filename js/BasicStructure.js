// renders shared sidebar, top header, and footer markup in one place
function renderSharedLayout() {
  const sidebarHost = document.getElementById("sidebar-container");
  const headerHost = document.getElementById("header-container");
  const footerHost = document.getElementById("footer-container");

  // inject sidebar if placeholder exists on the page
  if (sidebarHost) {
    sidebarHost.innerHTML =
      `<aside id="sidebar" class="sidebar" aria-label="Sidebar Navigation">` +
        `<button id="sidebar-toggle" type="button" class="btn btn-medium btn-dark sidebar-menu-btn" aria-expanded="false" aria-label="Toggle Sidebar">` +
            `<span aria-hidden="true">&#9776;</span>` +
        `</button>` +
        `<nav class="sidebar-nav">` +
            `<a href="https://www.lynchburg.edu" target="_blank" rel="noopener">` +
                `<span aria-hidden="true">&#127979;</span>` +
                `<span class="sidebar-label">University Website</span>` +
            `</a>` +
                `<a href="https://lyn-ss.colleague.elluciancloud.com/Student" target="_blank" rel="noopener">` +
                `<span aria-hidden="true">&#127891;</span>` +
                `<span class="sidebar-label">myHive</span>` +
            `</a>` +
            `<a href="https://moodle.lynchburg.edu/" target="_blank" rel="noopener">` +
                `<span aria-hidden="true">&#128218;</span>` +
                `<span class="sidebar-label">Lynchburg Moodle</span>` +
            `</a>` +
                `<a href="https://weather.com/us/virginia/city/lynchburg/today" target="_blank" rel="noopener">` +
                `<span aria-hidden="true">&#9925;</span>` +
                `<span class="sidebar-label">Local Weather</span>` +
            `</a>` +
        `</nav>` +
      `</aside>`;
  }

  // inject top header if placeholder exists on the page
  if (headerHost) {
    headerHost.innerHTML =
      `<header class="top-header">` +
        `<a href="HomePage.html" class="brand-title">` +
            `<img src="./images/lynchburgLogo.png" alt="University of Lynchburg emblem" class="brand-logo">` +
            ` University of Lynchburg ` +
        `</a>` +
        `<div class="header-right">` +
            `<nav aria-label="Primary Navigation" class="header-links">` +
                `<a href="HomePage.html">Home</a>` +
                `<a href="DiningPage.html">Dining</a>` +
                `<a href="MapPage.html">Campus Map</a>` +
            `</nav>` +
        `</div>` +
      `</header>`;
  }

  // inject shared footer if placeholder exists on the page
  if (footerHost) {
    footerHost.innerHTML =
      `<footer class="site-footer">` +
        `<span>Campus Life Super App &copy; 2026</span>` +
      `</footer>`;
  }
}

// highlights active header link for the current HTML file
function setActiveNavLink() {
  const currentPage =
    window.location.pathname.split("/").pop() || "HomePage.html";

  document.querySelectorAll(".header-links a").forEach((link) => {
    const isCurrent = link.getAttribute("href") === currentPage;

    // toggle active class so CSS highlights current page link
    link.classList.toggle("active", isCurrent);

    // let screen readers know which page is currently open
    if (isCurrent) {
      link.setAttribute("aria-current", "page");
    }
  });
}

// attaches collapse/expand behavior to injected sidebar controls
function initSidebarToggle() {
  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  if (!sidebar || !sidebarToggle) return;

  sidebarToggle.addEventListener("click", () => {
    // flip expanded class on and off when toggle button is clicked
    const isExpanded = sidebar.classList.toggle("expanded");

    // keep button accessibility state in sync with sidebar open state
    sidebarToggle.setAttribute("aria-expanded", String(isExpanded));

    // preventing background scroll when full-screen mobile sidebar is open
    const isMobile = window.matchMedia("(max-width: 600px)").matches;
    document.body.style.overflow = isExpanded && isMobile ? "hidden" : "";
  });
}

renderSharedLayout();
setActiveNavLink();
initSidebarToggle();