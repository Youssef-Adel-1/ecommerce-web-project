// Shared API helper: all pages talk to the Express backend with fetch().
// When the pages are served by the backend (http://localhost:3000) the API
// is same-origin; when opened as files, fall back to localhost:3000.
(function () {
    const API_BASE = window.location.protocol.startsWith("http")
        ? ""
        : "http://localhost:3000";

    async function apiFetch(path, options) {
        let response;
        try {
            response = await fetch(API_BASE + path, {
                headers: { "Content-Type": "application/json" },
                ...options
            });
        } catch (err) {
            throw new Error("Could not reach the server. Is the backend running (npm run dev)?");
        }
        let data = null;
        try { data = await response.json(); } catch { /* empty body */ }
        if (!response.ok) {
            const msg = (data && (data.message || (data.errors || []).join(", "))) ||
                ("Request failed (" + response.status + ")");
            throw new Error(msg);
        }
        return data;
    }

    function formatPrice(value) { return "$" + Number(value || 0).toFixed(2); }

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = String(text ?? "");
        return div.innerHTML;
    }

    const CATEGORY_LABELS = {
        electronics: "Electronics",
        fashion: "Fashion",
        home: "Home & Kitchen"
    };
    function categoryLabel(category) {
        return CATEGORY_LABELS[category] || category || "General";
    }

    // Same card markup/classes as the Phase 1 products page.
    function productCardHtml(product) {
        const id = encodeURIComponent(product._id);
        return `
            <article class="product-card" data-id="${escapeHtml(product._id)}" data-category="${escapeHtml(product.category)}">
                <a class="product-link" href="product-details.html?id=${id}"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}"></a>
                <span class="product-category">${escapeHtml(categoryLabel(product.category))}</span>
                <a class="product-link" href="product-details.html?id=${id}"><h2 class="title">${escapeHtml(product.name)}</h2></a>
                <p>${escapeHtml(product.description)}</p>
                <div class="product-footer">
                    <span class="product-price">${formatPrice(product.price)}</span>
                    <button type="button" class="product-button" data-add-to-cart="${escapeHtml(product._id)}">Add to Cart</button>
                </div>
            </article>`;
    }

    function bindAddToCart(container, productsById) {
        container.querySelectorAll("[data-add-to-cart]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const product = productsById[btn.dataset.addToCart];
                if (!product || !window.HAVEN) return;
                const result = window.HAVEN.addToCart(product, 1);
                if (result.added === 0) {
                    window.HAVEN.showToast(`Maximum quantity (${result.maxQuantity}) reached for ${product.name}.`);
                } else {
                    window.HAVEN.showToast(`${product.name} added to your cart.`);
                }
            });
        });
    }

    window.HAVEN_API = {
        apiFetch, formatPrice, escapeHtml, categoryLabel, productCardHtml, bindAddToCart,
        getProducts: (category) =>
            apiFetch("/api/products" + (category && category !== "all" ? "?category=" + encodeURIComponent(category) : "")),
        getProduct: (id) => apiFetch("/api/products/" + encodeURIComponent(id)),
        createProduct: (body) => apiFetch("/api/products", { method: "POST", body: JSON.stringify(body) }),
        updateProduct: (id, body) => apiFetch("/api/products/" + encodeURIComponent(id), { method: "PUT", body: JSON.stringify(body) }),
        deleteProduct: (id) => apiFetch("/api/products/" + encodeURIComponent(id), { method: "DELETE" }),
        getOrders: () => apiFetch("/api/orders"),
        createOrder: (body) => apiFetch("/api/orders", { method: "POST", body: JSON.stringify(body) })
    };
})();
