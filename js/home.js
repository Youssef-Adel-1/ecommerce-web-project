// Landing page: featured products loaded from the API (no hard-coded data).
document.addEventListener("DOMContentLoaded", async () => {
    const grid = document.getElementById("featured-products");
    if (!grid) return;
    try {
        const products = await window.HAVEN_API.getProducts();
        const featured = products.filter((p) => p.featured);
        const list = (featured.length ? featured : products).slice(0, 4);
        if (!list.length) {
            grid.innerHTML = "<p>No products yet. Run the seed script (npm run seed).</p>";
            return;
        }
        grid.innerHTML = list.map(window.HAVEN_API.productCardHtml).join("");
        const byId = {};
        list.forEach((p) => { byId[p._id] = p; });
        window.HAVEN_API.bindAddToCart(grid, byId);
    } catch (err) {
        grid.innerHTML = "<p>Could not load featured products: " +
            window.HAVEN_API.escapeHtml(err.message) + "</p>";
    }
});
