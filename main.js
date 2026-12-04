/* HAVEN landing page interactions */

const themeToggle = document.querySelector(".theme-toggle");
const menuButton = document.querySelector(".mobile-menu");
const nav = document.querySelector(".navlinks");
const cartToast = document.querySelector(".cart-toast");
const reviewCards = document.querySelector(".review-cards");
const reviewButtons = document.querySelectorAll(".review-arrows button");

// Restore the visitor's saved theme preference.
const savedTheme = localStorage.getItem("haven-theme");
if (savedTheme === "dark") {
    document.body.classList.add("dark");
}

function updateThemeButton() {
    if (!themeToggle) return;
    const isDark = document.body.classList.contains("dark");
    themeToggle.textContent = isDark ? "☼" : "☾";
    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme"
    );
    themeToggle.title = isDark ? "Switch to light theme" : "Switch to dark theme";
}
updateThemeButton();

themeToggle?.addEventListener("click", () => {
    const isDark = document.body.classList.toggle("dark");
    localStorage.setItem("haven-theme", isDark ? "dark" : "light");
    updateThemeButton();
});

// Toggle the mobile navigation and close it after a visitor selects a section.
menuButton?.addEventListener("click", () => {
    const isOpen = nav?.classList.toggle("open") ?? false;
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    menuButton.textContent = isOpen ? "×" : "☰";
});

nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuButton?.setAttribute("aria-expanded", "false");
        menuButton?.setAttribute("aria-label", "Open menu");
        if (menuButton) menuButton.textContent = "☰";
    });
});

// Keep a simple cart count in local storage for this front-end demonstration.
let cartItems = Number.parseInt(localStorage.getItem("haven-cart-count") || "0", 10);
if (!Number.isFinite(cartItems) || cartItems < 0) cartItems = 0;
let toastTimer;

document.querySelectorAll(".add-cart").forEach((button) => {
    button.addEventListener("click", () => {
        const product = button.closest("article")?.querySelector("h3")?.textContent.trim();
        if (!product) return;

        cartItems += 1;
        localStorage.setItem("haven-cart-count", String(cartItems));

        if (cartToast) {
            cartToast.textContent = `${product} added to your cart. Cart items: ${cartItems}.`;
            cartToast.classList.add("show");
            window.clearTimeout(toastTimer);
            toastTimer = window.setTimeout(() => cartToast.classList.remove("show"), 2200);
        }
    });
});

// Show two customer reviews at a time and move the active indicator with them.
const reviewDots = document.querySelectorAll(".pagination button");
const reviewItems = reviewCards ? Array.from(reviewCards.querySelectorAll(".review")) : [];
let reviewPosition = 0;

function showReviews(position) {
    if (!reviewItems.length) return;
    reviewPosition = (position + reviewItems.length) % reviewItems.length;
    reviewItems.forEach((card, index) => {
        const visible = index === reviewPosition || index === (reviewPosition + 1) % reviewItems.length;
        card.classList.toggle("is-visible", visible);
    });
    reviewDots.forEach((dot, index) => {
        const active = index === reviewPosition;
        dot.classList.toggle("active", active);
        dot.setAttribute("aria-current", active ? "true" : "false");
    });
}

reviewButtons.forEach((button, index) => {
    button.addEventListener("click", () => showReviews(reviewPosition + (index === 0 ? -1 : 1)));
});
reviewDots.forEach((dot, index) => {
    dot.addEventListener("click", () => showReviews(index));
});
showReviews(0);
