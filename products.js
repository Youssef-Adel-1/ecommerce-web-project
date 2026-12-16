// Listing page: products come from GET /api/products (category filter is
// done by the API), search filters the loaded list. No hard-coded data.
document.addEventListener("DOMContentLoaded", () => {
    const grid = document.getElementById("products-grid");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const searchForm = document.querySelector(".search-bar");
    const searchInput = document.getElementById("search-input");
    const noResults = document.getElementById("no-results");
    let activeCategory = "all";
    let loadedProducts = [];

    function render() {
        const term = (searchInput?.value || "").trim().toLowerCase();
        const visible = loadedProducts.filter((p) =>
            !term || p.name.toLowerCase().includes(term) ||
            (p.description || "").toLowerCase().includes(term));
        grid.innerHTML = visible.map(window.HAVEN_API.productCardHtml).join("");
        const byId = {};
        visible.forEach((p) => { byId[p._id] = p; });
        window.HAVEN_API.bindAddToCart(grid, byId);
        if (noResults) noResults.hidden = visible.length > 0;
    }

    async function load(category) {
        grid.innerHTML = "<p>Loading products...</p>";
        try {
            loadedProducts = await window.HAVEN_API.getProducts(category);
            render();
        } catch (err) {
            loadedProducts = [];
            grid.innerHTML = "<p>Could not load products: " +
                window.HAVEN_API.escapeHtml(err.message) + "</p>";
            if (noResults) noResults.hidden = true;
        }
    }

    function setActiveCategory(category) {
        const valid = Array.from(filterButtons).some((b) => b.dataset.filter === category);
        activeCategory = valid ? category : "all";
        filterButtons.forEach((b) =>
            b.classList.toggle("active", b.dataset.filter === activeCategory));
    }

    const params = new URLSearchParams(window.location.search);
    setActiveCategory((params.get("category") || "all").toLowerCase());
    load(activeCategory);

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            setActiveCategory(button.dataset.filter);
            load(activeCategory);
        });
    });
    searchForm?.addEventListener("submit", (e) => { e.preventDefault(); render(); });
    searchInput?.addEventListener("input", render);
});
