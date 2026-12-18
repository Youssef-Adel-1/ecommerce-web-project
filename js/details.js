// Details page: one product from GET /api/products/:id.
// Old links used slugs (?id=airpods), so a slug is first resolved through
// the list endpoint, then the single-product endpoint is called.
document.addEventListener("DOMContentLoaded", async () => {
    const { formatPrice, escapeHtml, categoryLabel } = window.HAVEN_API;
    const urlId = new URLSearchParams(window.location.search).get("id");

    function getStars(rating) {
        const full = Math.max(0, Math.min(5, Math.round(rating || 0)));
        return "★★★★★".slice(0, full) + "☆☆☆☆☆".slice(0, 5 - full);
    }

    function showNotFound() {
        ["pd-product", "pd-specs-section", "pd-reviews-section", "pd-related-section"]
            .forEach((id) => { document.getElementById(id).hidden = true; });
        document.getElementById("pd-not-found").hidden = false;
    }

    let product = null;
    let allProducts = [];
    try {
        allProducts = await window.HAVEN_API.getProducts();
        const match = !urlId
            ? allProducts[0]
            : allProducts.find((p) => String(p._id) === urlId || p.slug === urlId);
        if (!match) { showNotFound(); return; }
        product = await window.HAVEN_API.getProduct(match._id);
    } catch (err) {
        showNotFound();
        document.querySelector("#pd-not-found h2").textContent =
            "Could not load this product: " + err.message;
        return;
    }

    document.title = product.name + " | HAVEN";
    document.getElementById("pd-crumb-name").textContent = product.name;
    const img = document.getElementById("pd-image");
    img.src = product.image;
    img.alt = product.name;
    document.getElementById("pd-category").textContent = categoryLabel(product.category);
    document.getElementById("pd-name").textContent = product.name;
    document.getElementById("pd-price").textContent = formatPrice(product.price);
    document.getElementById("pd-description").textContent = product.description;

    const reviews = product.reviews || [];
    const ratingBox = document.getElementById("pd-rating");
    ratingBox.querySelector(".pd-stars").textContent = getStars(product.rating);
    ratingBox.querySelector(".pd-rating-text").textContent =
        Number(product.rating || 0).toFixed(1) + " (" + reviews.length + " reviews)";

    const specsBody = document.getElementById("pd-specs").querySelector("tbody");
    specsBody.innerHTML = Object.entries(product.specs || {})
        .map(([k, v]) => "<tr><th>" + escapeHtml(k) + "</th><td>" + escapeHtml(v) + "</td></tr>")
        .join("");

    document.getElementById("pd-reviews").innerHTML = reviews.map((r) =>
        '<div class="pd-review"><div class="pd-review-head"><strong>' +
        escapeHtml(r.name) + '</strong><span class="pd-stars">' + getStars(r.rating) +
        "</span></div><p>" + escapeHtml(r.text) + "</p></div>").join("");

    const related = allProducts
        .filter((p) => p._id !== product._id)
        .sort((a, b) => (b.category === product.category) - (a.category === product.category))
        .slice(0, 4);
    document.getElementById("pd-related").innerHTML = related.map((p) =>
        '<a class="pd-related-card" href="product-details.html?id=' + encodeURIComponent(p._id) + '">' +
        '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '">' +
        "<h3>" + escapeHtml(p.name) + "</h3><span>" + formatPrice(p.price) + "</span></a>").join("");

    const qtyInput = document.getElementById("pd-qty");
    const totalText = document.getElementById("pd-total");
    function updateTotal() {
        let qty = Number.parseInt(qtyInput.value, 10);
        if (Number.isNaN(qty) || qty < 1) qty = 1;
        if (qty > 10) qty = 10;
        qtyInput.value = qty;
        totalText.textContent = formatPrice(product.price * qty);
    }
    updateTotal();
    document.getElementById("pd-minus").addEventListener("click", () => {
        qtyInput.value = Number(qtyInput.value) - 1; updateTotal();
    });
    document.getElementById("pd-plus").addEventListener("click", () => {
        qtyInput.value = Number(qtyInput.value) + 1; updateTotal();
    });
    qtyInput.addEventListener("change", updateTotal);
    document.getElementById("pd-add").addEventListener("click", () => {
        updateTotal();
        const qty = Number(qtyInput.value);
        if (window.HAVEN) {
            const result = window.HAVEN.addToCart(product, qty);
            if (result.added === 0) {
                window.HAVEN.showToast("Maximum quantity (" + result.maxQuantity + ") reached for " + product.name + ".");
            } else if (result.capped) {
                window.HAVEN.showToast("Only " + result.added + " × " + product.name + " added (maximum " + result.maxQuantity + " per item).");
            } else {
                window.HAVEN.showToast(result.added + " × " + product.name + " added to your cart.");
            }
        }
        qtyInput.value = 1;
        updateTotal();
    });
});
