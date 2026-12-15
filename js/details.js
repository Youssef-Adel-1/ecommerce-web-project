const API_BASE = window.HAVEN?.API_BASE ?? (window.location.port === "3000" ? "" : "http://localhost:3000");

const CATEGORY_LABELS = {
    electronics: "Electronics",
    fashion: "Fashion",
    home: "Home & Kitchen"
};

function formatPrice(price) {
    return "$" + Number(price).toFixed(2);
}

function getStars(rating) {
    const full = Math.round(Number(rating) || 0);
    return "★★★★★".slice(0, full) + "☆☆☆☆☆".slice(0, 5 - full);
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text ?? "");
    return div.innerHTML;
}

function showNotFound() {
    document.getElementById("pd-product").hidden = true;
    document.getElementById("pd-specs-section").hidden = true;
    document.getElementById("pd-reviews-section").hidden = true;
    document.getElementById("pd-related-section").hidden = true;
    document.getElementById("pd-not-found").hidden = false;
}

function displayProduct(product, allProducts) {
    document.title = product.name + " | HAVEN";
    document.getElementById("pd-crumb-name").textContent = product.name;

    const img = document.getElementById("pd-image");
    img.src = product.image;
    img.alt = product.name;

    document.getElementById("pd-category").textContent =
        CATEGORY_LABELS[product.category] || product.category;
    document.getElementById("pd-name").textContent = product.name;
    document.getElementById("pd-price").textContent = formatPrice(product.price);
    document.getElementById("pd-description").textContent = product.description;

    const reviews = Array.isArray(product.reviews) ? product.reviews : [];
    const rating = Number(product.rating) || 0;

    const ratingBox = document.getElementById("pd-rating");
    ratingBox.querySelector(".pd-stars").textContent = getStars(rating);
    ratingBox.querySelector(".pd-rating-text").textContent =
        rating.toFixed(1) + " (" + reviews.length + " reviews)";

    const specsBody = document.getElementById("pd-specs").querySelector("tbody");
    specsBody.innerHTML = "";
    const specs = product.specs || {};
    const specEntries = Object.entries(specs);
    if (specEntries.length === 0) {
        document.getElementById("pd-specs-section").hidden = true;
    } else {
        for (const [key, value] of specEntries) {
            specsBody.innerHTML +=
                "<tr><th>" + escapeHtml(key) + "</th><td>" + escapeHtml(value) + "</td></tr>";
        }
    }

    const reviewsBox = document.getElementById("pd-reviews");
    reviewsBox.innerHTML = "";
    if (reviews.length === 0) {
        reviewsBox.innerHTML = "<p>No customer reviews yet.</p>";
    } else {
        reviews.forEach((r) => {
            reviewsBox.innerHTML +=
                '<div class="pd-review">' +
                    '<div class="pd-review-head">' +
                        "<strong>" + escapeHtml(r.name) + "</strong>" +
                        '<span class="pd-stars">' + getStars(r.rating) + "</span>" +
                    "</div>" +
                    "<p>" + escapeHtml(r.text) + "</p>" +
                "</div>";
        });
    }

    const relatedBox = document.getElementById("pd-related");
    relatedBox.innerHTML = "";
    const sameCategory = allProducts.filter(
        (p) => p._id !== product._id && p.category === product.category
    );
    const otherProducts = allProducts.filter(
        (p) => p._id !== product._id && p.category !== product.category
    );
    const relatedList = sameCategory.concat(otherProducts).slice(0, 4);

    relatedList.forEach((p) => {
        relatedBox.innerHTML +=
            '<a class="pd-related-card" href="product-details.html?id=' + encodeURIComponent(p._id) + '">' +
                '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '">' +
                "<h3>" + escapeHtml(p.name) + "</h3>" +
                "<span>" + formatPrice(p.price) + "</span>" +
            "</a>";
    });
}

document.addEventListener("DOMContentLoaded", async () => {
    const params = new URLSearchParams(window.location.search);
    const urlId = params.get("id");

    let allProducts = [];
    let product = null;

    try {
        const listRes = await fetch(`${API_BASE}/api/products`);
        if (listRes.ok) {
            allProducts = await listRes.json();
        }

        if (!urlId) {
            product = allProducts[0] || null;
        } else {
            const singleRes = await fetch(`${API_BASE}/api/products/${encodeURIComponent(urlId)}`);
            if (singleRes.ok) {
                product = await singleRes.json();
            } else {
                product = allProducts.find((p) => p.slug === urlId) || null;
            }
        }
    } catch {
        showNotFound();
        return;
    }

    if (!product) {
        showNotFound();
        return;
    }

    displayProduct(product, allProducts);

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
        qtyInput.value = Number(qtyInput.value) - 1;
        updateTotal();
    });

    document.getElementById("pd-plus").addEventListener("click", () => {
        qtyInput.value = Number(qtyInput.value) + 1;
        updateTotal();
    });

    qtyInput.addEventListener("change", updateTotal);

    document.getElementById("pd-add").addEventListener("click", () => {
        updateTotal();
        const qty = Number(qtyInput.value);
        if (window.HAVEN) {
            const result = window.HAVEN.addToCart(product, qty);
            if (result.added === 0) {
                window.HAVEN.showToast(
                    "Maximum quantity (" + result.maxQuantity + ") reached for " + product.name + "."
                );
            } else if (result.capped) {
                window.HAVEN.showToast(
                    "Only " + result.added + " × " + product.name + " added (maximum " + result.maxQuantity + " per item)."
                );
            } else {
                window.HAVEN.showToast(result.added + " × " + product.name + " added to your cart.");
            }
        }
        qtyInput.value = 1;
        updateTotal();
    });
});
