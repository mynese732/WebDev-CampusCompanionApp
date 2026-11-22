// getting the current page filename from the URL (for example, "HomePage.html")
const currentPage = window.location.pathname.split("/").pop() || "HomePage.html";

// going through each header link and highlighting the one that matches the current page
document.querySelectorAll(".header-links a").forEach((link) => {
    const isCurrent = link.getAttribute("href") === currentPage;

    // Toggle the "active" class so CSS can highlight the current page link
    link.classList.toggle("active", isCurrent);

    // Let screen readers know which page is currently open
    if (isCurrent) {
        link.setAttribute("aria-current", "page");
    }
});

// grabbing the sidebar and toggle button (present on every page)
const sidebar = document.getElementById("sidebar");
const sidebarToggle = document.getElementById("sidebar-toggle");

sidebarToggle.addEventListener("click", () => {
    // flipping the "expanded" class on and off when the button is clicked
    const isExpanded = sidebar.classList.toggle("expanded");

    // keeps the button's accessibility state in sync with whether the sidebar is open
    sidebarToggle.setAttribute("aria-expanded", isExpanded);
});




