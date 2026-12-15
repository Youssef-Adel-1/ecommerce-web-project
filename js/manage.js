document.addEventListener("DOMContentLoaded", () => {
    const API_BASE = window.HAVEN?.API_BASE ?? (window.location.port === "3000" ? "" : "http://localhost:3000");

    const form = document.getElementById("manage-product-form");
    const formTitle = document.getElementById("manage-form-title");
    const submitBtn = document.getElementById("manage-submit-btn");
    const cancelEditBtn = document.getElementById("manage-cancel-btn");
    const feedback = document.getElementById("manage-feedback");

    const productIdInput = document.getElementById("prod-id");
    const nameInput = document.getElementById("prod-name");
    const categoryInput = document.getElementById("prod-category");
    const priceInput = document.getElementById("prod-price");
    const imageInput = document.getElementById("prod-image");
    const ratingInput = document.getElementById("prod-rating");
    const descInput = document.getElementById("prod-description");
    const featuredInput = document.getElementById("prod-featured");

    const productsList = document.getElementById("manage-products-list");
    const productsCount = document.getElementById("manage-products-count");
    const ordersList = document.getElementById("manage-orders-list");
    const ordersCount = document.getElementById("manage-orders-count");

    let productsCache = [];

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = String(text ?? "");
        return div.innerHTML;
    }

    function showFeedback(message, isError = false) {
        feedback.textContent = message;
        feedback.className = "manage-feedback " + (isError ? "err" : "ok");
    }

    function resetForm() {
        form.reset();
        productIdInput.value = "";
        ratingInput.value = "4.5";
        formTitle.textContent = "Add New Product";
        submitBtn.textContent = "Add Product";
        cancelEditBtn.hidden = true;
    }

    function startEdit(product) {
        productIdInput.value = product._id;
        nameInput.value = product.name || "";
        categoryInput.value = product.category || "electronics";
        priceInput.value = product.price ?? "";
        imageInput.value = product.image || "";
        ratingInput.value = product.rating ?? 4.5;
        descInput.value = product.description || "";
        featuredInput.checked = Boolean(product.featured);

        formTitle.textContent = "Edit Product";
        submitBtn.textContent = "Save Changes";
        cancelEditBtn.hidden = false;
        feedback.textContent = "";
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function loadProducts() {
        try {
            const res = await fetch(`${API_BASE}/api/products`);
            if (!res.ok) throw new Error("Failed to load products");
            const products = await res.json();
            productsCache = Array.isArray(products) ? products : [];
            productsCount.textContent = `${productsCache.length} products`;

            if (productsCache.length === 0) {
                productsList.innerHTML = "<p>No products found in database.</p>";
                return;
            }

            productsList.innerHTML = productsCache
                .map(
                    (p) => `
                    <article class="manage-item" data-id="${escapeHtml(p._id)}">
                        <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">
                        <div class="manage-item-info">
                            <h3>${escapeHtml(p.name)}</h3>
                            <div class="manage-item-meta">
                                <span>$${Number(p.price).toFixed(2)}</span>
                                <span class="manage-badge">${escapeHtml(p.category)}</span>
                                ${p.featured ? '<span class="manage-badge">Featured</span>' : ""}
                            </div>
                        </div>
                        <div class="manage-item-actions">
                            <button type="button" class="manage-btn-edit">Edit</button>
                            <button type="button" class="manage-btn-delete">Delete</button>
                        </div>
                    </article>
                `
                )
                .join("");
        } catch {
            productsList.innerHTML =
                "<p>Unable to load products. Make sure the backend server is running.</p>";
        }
    }

    async function loadOrders() {
        try {
            const res = await fetch(`${API_BASE}/api/orders`);
            if (!res.ok) throw new Error("Failed to load orders");
            const orders = await res.json();
            const list = Array.isArray(orders) ? orders : [];
            ordersCount.textContent = `${list.length} orders`;

            if (list.length === 0) {
                ordersList.innerHTML = "<p>No orders placed yet.</p>";
                return;
            }

            ordersList.innerHTML = `
                <table class="orders-table">
                    <thead>
                        <tr>
                            <th>Order #</th>
                            <th>Customer</th>
                            <th>City</th>
                            <th>Items</th>
                            <th>Payment</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${list
                            .map((o) => {
                                const itemCount = Array.isArray(o.items)
                                    ? o.items.reduce((sum, i) => sum + (Number(i.quantity) || 0), 0)
                                    : 0;
                                return `
                                    <tr>
                                        <td><strong>${escapeHtml(o.orderNumber)}</strong></td>
                                        <td>${escapeHtml(o.customer?.name)}</td>
                                        <td>${escapeHtml(o.customer?.city)}</td>
                                        <td>${itemCount}</td>
                                        <td>${escapeHtml(o.paymentMethod)}</td>
                                        <td>$${Number(o.totals?.total || 0).toFixed(2)}</td>
                                    </tr>
                                `;
                            })
                            .join("")}
                    </tbody>
                </table>
            `;
        } catch {
            ordersList.innerHTML = "<p>Unable to load orders.</p>";
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        feedback.textContent = "";

        const editingId = productIdInput.value.trim();
        const payload = {
            name: nameInput.value.trim(),
            category: categoryInput.value,
            price: Number(priceInput.value),
            image: imageInput.value.trim(),
            rating: Number(ratingInput.value) || 0,
            description: descInput.value.trim(),
            featured: featuredInput.checked
        };

        if (!payload.name || !payload.image || !payload.description || Number.isNaN(payload.price)) {
            showFeedback("Please fill in all required fields.", true);
            return;
        }

        const url = editingId
            ? `${API_BASE}/api/products/${encodeURIComponent(editingId)}`
            : `${API_BASE}/api/products`;
        const method = editingId ? "PUT" : "POST";

        submitBtn.disabled = true;
        try {
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                showFeedback(data.error || "Operation failed.", true);
                return;
            }

            showFeedback(editingId ? "Product updated successfully!" : "Product added successfully!");
            window.HAVEN?.showToast(editingId ? "Product updated." : "Product added.");
            resetForm();
            await loadProducts();
        } catch {
            showFeedback("Could not connect to the backend server.", true);
        } finally {
            submitBtn.disabled = false;
        }
    });

    cancelEditBtn.addEventListener("click", () => {
        resetForm();
        feedback.textContent = "";
    });

    productsList.addEventListener("click", async (event) => {
        const itemEl = event.target.closest(".manage-item");
        if (!itemEl) return;
        const id = itemEl.dataset.id;

        if (event.target.classList.contains("manage-btn-edit")) {
            const product = productsCache.find((p) => String(p._id) === String(id));
            if (product) startEdit(product);
        } else if (event.target.classList.contains("manage-btn-delete")) {
            if (!window.confirm("Delete this product permanently?")) return;

            try {
                const res = await fetch(`${API_BASE}/api/products/${encodeURIComponent(id)}`, {
                    method: "DELETE"
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    showFeedback(data.error || "Could not delete product.", true);
                    return;
                }
                if (productIdInput.value === id) resetForm();
                showFeedback("Product deleted.");
                window.HAVEN?.showToast("Product deleted.");
                await loadProducts();
            } catch {
                showFeedback("Could not connect to the backend server.", true);
            }
        }
    });

    loadProducts();
    loadOrders();
});
