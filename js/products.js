document.addEventListener("DOMContentLoaded", () => {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const productCards = document.querySelectorAll(".product-card");
    const searchForm = document.querySelector(".search-bar");
    const searchInput = document.getElementById("search-input");
    const noResults = document.getElementById("no-results");

    let activeCategory = "all";

    function setActiveCategory(category) {
        const valid = Array.from(filterButtons).some(
            (btn) => btn.dataset.filter === category
        );
        activeCategory = valid ? category : "all";

        filterButtons.forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.filter === activeCategory);
        });
    }

    function filterProducts() {
        const searchTerm = (searchInput?.value || "").trim().toLowerCase();
        let visibleCount = 0;

        productCards.forEach((card) => {
            const cardCategory = card.dataset.category || "";
            const title = (card.querySelector(".title")?.textContent || "").toLowerCase();
            const desc = (card.querySelector("p")?.textContent || "").toLowerCase();

            const matchesCategory =
                activeCategory === "all" || cardCategory === activeCategory;
            const matchesSearch =
                searchTerm === "" ||
                title.includes(searchTerm) ||
                desc.includes(searchTerm);

            const isVisible = matchesCategory && matchesSearch;
            card.classList.toggle("hidden", !isVisible);
            if (isVisible) visibleCount += 1;
        });

        if (noResults) {
            noResults.hidden = visibleCount > 0;
        }
    }

    const params = new URLSearchParams(window.location.search);
    const initialCategory = (params.get("category") || "all").toLowerCase();
    setActiveCategory(initialCategory);
    filterProducts();

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            setActiveCategory(button.dataset.filter);
            filterProducts();
        });
    });

    searchForm?.addEventListener("submit", (event) => {
        event.preventDefault();
        filterProducts();
    });

    searchInput?.addEventListener("input", filterProducts);

    productCards.forEach((card) => {
        const addBtn = card.querySelector(".product-button");
        if (!addBtn) return;

        addBtn.addEventListener("click", () => {
            const id = Number(card.dataset.id);
            const name = card.querySelector(".title")?.textContent.trim() || "Product";
            const category =
                card.querySelector(".product-category")?.textContent.trim() || "General";
            const rawPrice = card.querySelector(".product-price")?.textContent || "0";
            const price = Number.parseFloat(rawPrice.replace(/[^0-9.]/g, "")) || 0;
            const image = card.querySelector("img")?.getAttribute("src") || "";

            if (window.HAVEN) {
                const result = window.HAVEN.addToCart(
                    { id, name, price, image, category },
                    1
                );
                if (result.added === 0) {
                    window.HAVEN.showToast(
                        `Maximum quantity (${result.maxQuantity}) reached for ${name}.`
                    );
                } else {
                    window.HAVEN.showToast(`${name} added to your cart.`);
                }
            }
        });
    });
});
