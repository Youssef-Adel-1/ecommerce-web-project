(function () {
    const API_BASE = window.location.port === "3000" ? "" : "http://localhost:3000";
    const CART_KEY = "cart";
    const THEME_KEY = "haven-theme";
    const USER_KEY = "currentUser";
    const MAX_ITEM_QTY = 10;

    let toastTimer = null;

    function safeParse(raw, fallback) {
        try {
            const parsed = JSON.parse(raw);
            return parsed ?? fallback;
        } catch {
            return fallback;
        }
    }

    function getCart() {
        const list = safeParse(localStorage.getItem(CART_KEY), []);
        return Array.isArray(list) ? list : [];
    }

    function saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        updateCartBadges();
    }

    function getCartCount() {
        return getCart().reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    }

    function updateCartBadges() {
        const count = getCartCount();
        document.querySelectorAll(".cart-count").forEach((badge) => {
            badge.textContent = String(count);
        });
    }

    function showToast(message) {
        const toast = document.querySelector(".cart-toast");
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("show");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => {
            toast.classList.remove("show");
        }, 2400);
    }

    function addToCart(product, quantity = 1) {
        const qty = Math.max(1, Math.min(MAX_ITEM_QTY, Number(quantity) || 1));
        const productId = String(product._id || product.id || "");
        const cart = getCart();
        const existing = cart.find((item) => String(item._id || item.id) === productId);

        let added = 0;
        let finalQuantity = 0;

        if (existing) {
            const currentQty = Math.max(0, Number(existing.quantity) || 0);
            finalQuantity = Math.min(MAX_ITEM_QTY, currentQty + qty);
            added = Math.max(0, finalQuantity - currentQty);
            existing.quantity = finalQuantity;
        } else {
            finalQuantity = qty;
            added = qty;
            cart.push({
                id: productId,
                _id: productId,
                name: product.name,
                price: Number(product.price),
                image: product.image,
                category: product.category,
                quantity: finalQuantity
            });
        }

        if (added > 0) {
            saveCart(cart);
        }

        return {
            added,
            quantity: finalQuantity,
            capped: added < qty,
            maxQuantity: MAX_ITEM_QTY,
            cart
        };
    }

    function getCurrentUser() {
        const user = safeParse(localStorage.getItem(USER_KEY), null);
        return user && typeof user === "object" && user.email ? user : null;
    }

    function updateAuthNav() {
        const loginBtn = document.querySelector(".login-btn");
        if (!loginBtn) return;

        const user = getCurrentUser();
        if (!user) {
            loginBtn.textContent = "Login";
            loginBtn.setAttribute("href", "login.html");
            loginBtn.title = "Log in to your account";
            return;
        }

        const firstName = (user.fullName || "Account").trim().split(/\s+/)[0];
        loginBtn.textContent = `${firstName} · Logout`;
        loginBtn.setAttribute("href", "#logout");
        loginBtn.title = `Signed in as ${user.fullName} — click to log out`;

        if (!loginBtn.dataset.logoutBound) {
            loginBtn.dataset.logoutBound = "true";
            loginBtn.addEventListener("click", (event) => {
                if (!getCurrentUser()) return;
                event.preventDefault();
                localStorage.removeItem(USER_KEY);
                showToast("You have been logged out.");
                window.setTimeout(() => window.location.reload(), 500);
            });
        }
    }

    window.HAVEN = {
        API_BASE,
        getCart,
        saveCart,
        getCartCount,
        updateCartBadges,
        addToCart,
        showToast,
        getCurrentUser,
        updateAuthNav
    };

    const themeToggle = document.querySelector(".theme-toggle");
    if (localStorage.getItem(THEME_KEY) === "dark") {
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
        localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
        updateThemeButton();
    });

    const menuButton = document.querySelector(".mobile-menu");
    const nav = document.querySelector(".navlinks");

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

    const reviewCards = document.querySelector(".review-cards");
    const reviewButtons = document.querySelectorAll(".review-arrows button");
    const reviewDots = document.querySelectorAll(".pagination button");
    const reviewItems = reviewCards ? Array.from(reviewCards.querySelectorAll(".review")) : [];
    let reviewPosition = 0;

    function showReviews(position) {
        if (!reviewItems.length) return;
        reviewPosition = (position + reviewItems.length) % reviewItems.length;
        const nextPosition = (reviewPosition + 1) % reviewItems.length;

        reviewItems.forEach((card, index) => {
            const isFirst = index === reviewPosition;
            const isSecond = index === nextPosition;
            card.classList.toggle("is-visible", isFirst || isSecond);
            card.style.order = isFirst ? "1" : isSecond ? "2" : "";
        });

        reviewDots.forEach((dot, index) => {
            const active = index === reviewPosition;
            dot.classList.toggle("active", active);
            dot.setAttribute("aria-current", active ? "true" : "false");
        });
    }

    reviewButtons.forEach((button, index) => {
        button.addEventListener("click", () =>
            showReviews(reviewPosition + (index === 0 ? -1 : 1))
        );
    });
    reviewDots.forEach((dot, index) => {
        dot.addEventListener("click", () => showReviews(index));
    });
    showReviews(0);

    updateCartBadges();
    updateAuthNav();

    const featuredContainer = document.querySelector(".category-row#collections");
    if (featuredContainer) {
        fetch(`${API_BASE}/api/products?featured=true`)
            .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Failed to load featured products"))))
            .then((products) => {
                if (!Array.isArray(products) || products.length === 0) return;
                featuredContainer.innerHTML = products
                    .slice(0, 4)
                    .map(
                        (p) => `
     <a aria-label="${p.name}" class="category" href="product-details.html?id=${encodeURIComponent(p._id)}">
      <img alt="${p.name}" loading="lazy" src="${p.image}"/>
      <span>${p.name}</span>
     </a>`
                    )
                    .join("");
            })
            .catch(() => {
                featuredContainer.innerHTML =
                    '<p style="grid-column: 1 / -1; text-align: center; opacity: 0.75;">Unable to load featured products. Make sure the backend server is running.</p>';
            });
    }

    window.addEventListener("storage", () => {
        updateCartBadges();
        updateAuthNav();
    });
})();
