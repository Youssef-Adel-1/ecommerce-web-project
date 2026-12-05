/* ==========================================================
   details.js — Product Details page (Person 3)

   What this file does:
   1. Holds the product data (same 10 products as products.html)
   2. Reads the product from the link:  product-details.html?id=airpods
   3. Fills the page (image, name, price, description, specs, reviews)
   4. Quantity selector (+ / − / typing) and live total
   5. "Add to Cart" -> saves into localStorage under the key "cart"

   Each item saved in "cart" looks like:
   { id, name, price, image, category, quantity }
   (price is a NUMBER, e.g. 199 — not "$199.00")
   ========================================================== */

(function () {
    "use strict";

    var CART_KEY = "cart";
    var MIN_QTY = 1;
    var MAX_QTY = 10;

    /* ---------- 1. Product data ---------- */
    var PRODUCTS = [
        {
            id: "airpods", name: "AirPods Wireless", category: "Electronics",
            price: 199, image: "images/AirPods.png", rating: 4.5,
            description: "Bluetooth earbuds with active noise cancellation, crystal-clear sound and all-day battery life. Pairs instantly with your phone and fits comfortably for hours.",
            specs: { Brand: "HAVEN Select", Connectivity: "Bluetooth 5.3", Battery: "Up to 24 hours (with case)", Warranty: "1 year" },
            reviews: [
                { name: "Sara M.", rating: 5, text: "Great sound and very comfortable. Totally worth the price." },
                { name: "Omar K.", rating: 4, text: "Battery lasts all day. Delivery was fast too." }
            ]
        },
        {
            id: "camera", name: "HD Camera", category: "Electronics",
            price: 120, image: "images/camera.jpg", rating: 4.3,
            description: "Capture every moment in sharp 4K video with 20x zoom. Light enough to carry everywhere, simple enough for beginners.",
            specs: { Brand: "HAVEN Select", Video: "4K Ultra HD", Zoom: "20x optical", Warranty: "1 year" },
            reviews: [
                { name: "Nour A.", rating: 5, text: "The zoom is amazing for the price. Photos look very sharp." },
                { name: "Karim S.", rating: 4, text: "Easy to use and the battery is decent." }
            ]
        },
        {
            id: "watch", name: "Classic Watch", category: "Clothes",
            price: 250, image: "images/watch.jpg", rating: 4.6,
            description: "A timeless white-dial watch with a mercury battery movement. Elegant enough for the office, simple enough for every day.",
            specs: { Brand: "HAVEN Select", Movement: "Quartz (mercury battery)", Dial: "Classic white", Warranty: "2 years" },
            reviews: [
                { name: "Mona H.", rating: 5, text: "Looks even better in person. I get compliments all the time." },
                { name: "Youssef T.", rating: 4, text: "Light and stylish. The strap is very comfortable." }
            ]
        },
        {
            id: "chair", name: "Chair", category: "Kitchen",
            price: 50, image: "images/chair.jpg", rating: 4.1,
            description: "A sturdy and comfortable chair that fits any dining table or kitchen corner. Easy to clean and simple to assemble.",
            specs: { Brand: "HAVEN Home", Material: "Wood and fabric", "Max load": "120 kg", Warranty: "6 months" },
            reviews: [
                { name: "Hala R.", rating: 4, text: "Solid and comfortable. Assembly took ten minutes." },
                { name: "Ahmed F.", rating: 4, text: "Good value for the price." }
            ]
        },
        {
            id: "headphones", name: "Wireless Headphones", category: "Electronics",
            price: 99, image: "images/headphones.jpg", rating: 4.4,
            description: "Over-ear wireless headphones with deep bass and a soft, comfortable fit. Perfect for music, calls and long study sessions.",
            specs: { Brand: "HAVEN Select", Connectivity: "Bluetooth 5.0", Battery: "Up to 30 hours", Warranty: "1 year" },
            reviews: [
                { name: "Laila B.", rating: 5, text: "The bass is great and they stay comfortable for hours." },
                { name: "Mostafa D.", rating: 4, text: "Good sound quality for this price." }
            ]
        },
        {
            id: "red-sneakers", name: "Red Sneakers", category: "Clothes",
            price: 199, image: "images/red-sneakers.jpg", rating: 4.5,
            description: "Bold red sneakers with a cushioned sole and breathable fabric. Made to stand out while keeping your feet comfortable all day.",
            specs: { Brand: "HAVEN Wear", Material: "Mesh and rubber", Sizes: "38 – 45", Warranty: "6 months" },
            reviews: [
                { name: "Dina E.", rating: 5, text: "Super comfortable and the color is gorgeous." },
                { name: "Tamer G.", rating: 4, text: "True to size. Very good quality." }
            ]
        },
        {
            id: "coffee-maker", name: "Coffee Maker", category: "Kitchen",
            price: 299, image: "images/CoffeMaker.png", rating: 4.7,
            description: "Brew fresh, hot coffee in minutes. Programmable timer and a keep-warm plate so your morning coffee is always ready.",
            specs: { Brand: "HAVEN Home", Capacity: "1.5 liters", Power: "1000 W", Warranty: "2 years" },
            reviews: [
                { name: "Rania Z.", rating: 5, text: "Makes great coffee and looks nice on the counter." },
                { name: "Hossam N.", rating: 5, text: "The timer feature is a lifesaver in the morning." }
            ]
        },
        {
            id: "shirt", name: "Men Shirt", category: "Clothes",
            price: 120, image: "images/Shirt.png", rating: 4.2,
            description: "A classic men's shirt made from soft, breathable cotton. A clean cut that works with jeans or a suit.",
            specs: { Brand: "HAVEN Wear", Material: "100% cotton", Sizes: "S – XXL", Care: "Machine washable" },
            reviews: [
                { name: "Adel M.", rating: 4, text: "Nice fabric and a good fit." },
                { name: "Sherif L.", rating: 4, text: "Looks smart and doesn't wrinkle easily." }
            ]
        },
        {
            id: "ps5", name: "PlayStation 5 Pro", category: "Electronics",
            price: 399, image: "images/PS5.png", rating: 4.9,
            description: "Next-level gaming with ultra-fast loading, stunning 4K graphics and immersive controller feedback.",
            specs: { Brand: "Sony", Storage: "2 TB SSD", Output: "4K up to 120 fps", Warranty: "1 year" },
            reviews: [
                { name: "Ziad W.", rating: 5, text: "Games load instantly and look unbelievable." },
                { name: "Farah Q.", rating: 5, text: "Best console I have owned. Fast delivery too." }
            ]
        },
        {
            id: "kettle", name: "Kettle", category: "Kitchen",
            price: 60, image: "images/Kettle.png", rating: 4.3,
            description: "A fast-boiling electric kettle with auto shut-off. Boils a full jug in just a few minutes.",
            specs: { Brand: "HAVEN Home", Capacity: "1.7 liters", Power: "2200 W", Warranty: "1 year" },
            reviews: [
                { name: "Salma O.", rating: 4, text: "Boils very fast and the design is neat." },
                { name: "Walid P.", rating: 5, text: "Simple, quick and does the job perfectly." }
            ]
        }
    ];

    /* ---------- Helpers ---------- */
    function $(id) { return document.getElementById(id); }

    function formatPrice(n) { return "$" + Number(n).toFixed(2); }

    function stars(rating) {
        var full = Math.round(rating);
        return "★★★★★".slice(0, full) + "☆☆☆☆☆".slice(0, 5 - full);
    }

    function findProduct(id) {
        for (var i = 0; i < PRODUCTS.length; i++) {
            if (PRODUCTS[i].id === id) return PRODUCTS[i];
        }
        return null;
    }

    // Read ?id=... ; if there is no id at all, show the first product
    function getProductFromUrl() {
        var id = new URLSearchParams(window.location.search).get("id");
        if (id === null) return PRODUCTS[0];
        return findProduct(id);
    }

    /* ---------- Cart (localStorage key: "cart") ---------- */
    function readCart() {
        try {
            var data = JSON.parse(localStorage.getItem(CART_KEY));
            return Array.isArray(data) ? data : [];
        } catch (e) {
            return [];
        }
    }

    function saveCart(cart) {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(cart));
            return true;
        } catch (e) {
            return false;
        }
    }

    function addToCart(product, quantity) {
        var cart = readCart();
        var existing = null;
        for (var i = 0; i < cart.length; i++) {
            if (cart[i].id === product.id) { existing = cart[i]; break; }
        }

        if (existing) {
            existing.quantity = (Number(existing.quantity) || 0) + quantity;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                category: product.category,
                quantity: quantity
            });
        }
        return saveCart(cart);
    }

    /* ---------- Toast message ---------- */
    var toastTimer;
    function showToast(message) {
        var toast = document.querySelector(".cart-toast");
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add("show");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () {
            toast.classList.remove("show");
        }, 2500);
    }

    /* ---------- Render ---------- */
    function renderProduct(product) {
        document.title = product.name + " | HAVEN";
        $("pd-crumb-name").textContent = product.name;

        var img = $("pd-image");
        img.src = product.image;
        img.alt = product.name;

        $("pd-category").textContent = product.category;
        $("pd-name").textContent = product.name;
        $("pd-price").textContent = formatPrice(product.price);
        $("pd-description").textContent = product.description;

        var ratingBox = $("pd-rating");
        ratingBox.setAttribute("aria-label", "Rated " + product.rating + " out of 5");
        ratingBox.querySelector(".pd-stars").textContent = stars(product.rating);
        ratingBox.querySelector(".pd-rating-text").textContent =
            product.rating.toFixed(1) + " (" + product.reviews.length + " reviews)";
    }

    function renderSpecs(product) {
        var body = $("pd-specs").querySelector("tbody");
        body.innerHTML = "";
        Object.keys(product.specs).forEach(function (label) {
            var tr = document.createElement("tr");
            var th = document.createElement("th");
            var td = document.createElement("td");
            th.textContent = label;
            td.textContent = product.specs[label];
            tr.appendChild(th);
            tr.appendChild(td);
            body.appendChild(tr);
        });
    }

    function renderReviews(product) {
        var box = $("pd-reviews");
        box.innerHTML = "";
        product.reviews.forEach(function (r) {
            var article = document.createElement("article");
            article.className = "pd-review";

            var head = document.createElement("div");
            head.className = "pd-review-head";
            var who = document.createElement("strong");
            who.textContent = r.name;
            var st = document.createElement("span");
            st.className = "pd-stars";
            st.textContent = stars(r.rating);
            head.appendChild(who);
            head.appendChild(st);

            var p = document.createElement("p");
            p.textContent = r.text;

            article.appendChild(head);
            article.appendChild(p);
            box.appendChild(article);
        });
    }

    // Same-category products first, then fill up to 4 with the rest
    function renderRelated(product) {
        var box = $("pd-related");
        box.innerHTML = "";

        var others = PRODUCTS.filter(function (p) { return p.id !== product.id; });
        var same = others.filter(function (p) { return p.category === product.category; });
        var rest = others.filter(function (p) { return p.category !== product.category; });
        var list = same.concat(rest).slice(0, 4);

        list.forEach(function (p) {
            var a = document.createElement("a");
            a.className = "pd-related-card";
            a.href = "product-details.html?id=" + encodeURIComponent(p.id);

            var im = document.createElement("img");
            im.src = p.image;
            im.alt = p.name;
            var h = document.createElement("h3");
            h.textContent = p.name;
            var price = document.createElement("span");
            price.textContent = formatPrice(p.price);

            a.appendChild(im);
            a.appendChild(h);
            a.appendChild(price);
            box.appendChild(a);
        });
    }

    function showNotFound() {
        $("pd-product").hidden = true;
        $("pd-specs-section").hidden = true;
        $("pd-reviews-section").hidden = true;
        $("pd-related-section").hidden = true;
        $("pd-not-found").hidden = false;
        document.title = "Product not found | HAVEN";
        $("pd-crumb-name").textContent = "Not found";
    }

    /* ---------- Quantity selector ---------- */
    function setupQuantity(product) {
        var input = $("pd-qty");
        var total = $("pd-total");

        function clamp(value) {
            var n = parseInt(value, 10);
            if (isNaN(n) || n < MIN_QTY) n = MIN_QTY;
            if (n > MAX_QTY) n = MAX_QTY;
            return n;
        }

        function update() {
            input.value = clamp(input.value);
            total.textContent = formatPrice(product.price * Number(input.value));
        }

        input.min = MIN_QTY;
        input.max = MAX_QTY;
        input.value = 1;

        $("pd-minus").addEventListener("click", function () {
            input.value = clamp(input.value) - 1;
            update();
        });
        $("pd-plus").addEventListener("click", function () {
            input.value = clamp(input.value) + 1;
            update();
        });
        input.addEventListener("change", update);
        input.addEventListener("input", function () {
            // live total while typing (without forcing the value yet)
            total.textContent = formatPrice(product.price * clamp(input.value));
        });

        update();

        // "Add to Cart"
        $("pd-add").addEventListener("click", function () {
            var qty = clamp(input.value);
            if (addToCart(product, qty)) {
                showToast(qty + " × " + product.name + " added to your cart.");
                input.value = 1;
                update();
            } else {
                showToast("Sorry, we couldn't save your cart. Please try again.");
            }
        });
    }

    /* ---------- Start ---------- */
    document.addEventListener("DOMContentLoaded", function () {
        var product = getProductFromUrl();
        if (!product) {
            showNotFound();
            return;
        }
        renderProduct(product);
        renderSpecs(product);
        renderReviews(product);
        renderRelated(product);
        setupQuantity(product);
    });
})();
