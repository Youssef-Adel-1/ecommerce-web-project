document.addEventListener("DOMContentLoaded", () => {
    const API_BASE = window.HAVEN?.API_BASE ?? (window.location.port === "3000" ? "" : "http://localhost:3000");

    const filterButtons = document.querySelectorAll(".filter-btn");
    const productsGrid = document.getElementById("products-grid") || document.querySelector(".products-page");
    const searchForm = document.querySelector(".search-bar");
    const searchInput = document.getElementById("search-input");
    const noResults = document.getElementById("no-results");

    const CATEGORY_LABELS = {
        electronics: "Electronics",
        fashion: "Fashion",
        home: "Home & Kitchen"
    };

    let activeCategory = "all";
    let loadedProducts = [];

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = String(text ?? "");
        return div.innerHTML;
    }

    function setActiveCategory(category) {
        const valid = Array.from(filterButtons).some(
            (btn) => btn.dataset.filter === category
        );
        activeCategory = valid ? category : "all";

        filterButtons.forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.filter === activeCategory);
        });
    }

    function renderProducts(products) {
        if (!productsGrid) return;
        loadedProducts = products;

        if (!products.length) {
            productsGrid.innerHTML = "";
            if (noResults) noResults.hidden = false;
            return;
        }

        if (noResults) noResults.hidden = true;

        productsGrid.innerHTML = products
            .map((product) => {
                const categoryLabel = CATEGORY_LABELS[product.category] || product.category;
                const detailsUrl = `product-details.html?id=${encodeURIComponent(product._id)}`;
                return `
                    <article class="product-card" data-id="${escapeHtml(product._id)}" data-category="${escapeHtml(product.category)}">
                        <a class="product-link" href="${detailsUrl}">
                            <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}">
                        </a>
                        <span class="product-category">${escapeHtml(categoryLabel)}</span>
                        <a class="product-link" href="${detailsUrl}">
                            <h2 class="title">${escapeHtml(product.name)}</h2>
                        </a>
                        <p>${escapeHtml(product.description)}</p>
                        <div class="product-footer">
                            <span class="product-price">$${Number(product.price).toFixed(2)}</span>
                            <button type="button" class="product-button">Add to Cart</button>
                        </div>
                    </article>
                `;
            })
            .join("");
    }

    async function fetchAndRenderProducts() {
        if (!productsGrid) return;

        const query = new URLSearchParams();
        if (activeCategory && activeCategory !== "all") {
            query.set("category", activeCategory);
        }
        const searchTerm = (searchInput?.value || "").trim();
        if (searchTerm) {
            query.set("search", searchTerm);
        }

        const qs = query.toString();
        const url = `${API_BASE}/api/products${qs ? `?${qs}` : ""}`;

        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error("Failed to load products");
            const products = await res.json();
            renderProducts(Array.isArray(products) ? products : []);
        } catch {
            productsGrid.innerHTML = "";
            if (noResults) {
                noResults.textContent = "Could not load products. Make sure the backend server is running.";
                noResults.hidden = false;
            }
        }
    }

    const params = new URLSearchParams(window.location.search);
    const initialCategory = (params.get("category") || "all").toLowerCase();
    setActiveCategory(initialCategory);
    fetchAndRenderProducts();

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            setActiveCategory(button.dataset.filter);
            fetchAndRenderProducts();
        });
    });

    searchForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        fetchAndRenderProducts();
    });

    searchInput?.addEventListener("input", fetchAndRenderProducts);

    productsGrid?.addEventListener("click", (event) => {
        const addBtn = event.target.closest(".product-button");
        if (!addBtn) return;

        const card = addBtn.closest(".product-card");
        if (!card) return;

        const id = card.dataset.id;
        const product = loadedProducts.find((p) => String(p._id) === String(id));
        if (!product || !window.HAVEN) return;

        const result = window.HAVEN.addToCart(product, 1);
        if (result.added === 0) {
            window.HAVEN.showToast(
                `Maximum quantity (${result.maxQuantity}) reached for ${product.name}.`
            );
        } else {
            window.HAVEN.showToast(`${product.name} added to your cart.`);
        }
    });
});
