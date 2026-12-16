// Manage page: Add / Edit / Delete products through the API.
document.addEventListener("DOMContentLoaded", () => {
    const { escapeHtml, formatPrice, categoryLabel } = window.HAVEN_API;
    const list = document.getElementById("manage-list");
    const message = document.getElementById("manage-message");
    const form = document.getElementById("product-form");
    const fields = {
        id: document.getElementById("f-id"),
        name: document.getElementById("f-name"),
        slug: document.getElementById("f-slug"),
        category: document.getElementById("f-category"),
        price: document.getElementById("f-price"),
        image: document.getElementById("f-image"),
        description: document.getElementById("f-description"),
        rating: document.getElementById("f-rating"),
        featured: document.getElementById("f-featured")
    };
    let products = [];

    function showMessage(text, ok) {
        message.textContent = text;
        message.className = "manage-message " + (ok ? "ok" : "err");
    }

    function slugify(name) {
        return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    }

    function resetForm() {
        form.reset();
        fields.id.value = "";
        fields.rating.value = "0";
        document.getElementById("form-title").textContent = "Add Product";
        document.getElementById("f-submit").textContent = "Add Product";
        document.getElementById("f-cancel").hidden = true;
    }

    function render() {
        document.getElementById("manage-count").textContent = products.length;
        if (!products.length) {
            list.innerHTML = "<p>No products yet. Add the first one with the form.</p>";
            return;
        }
        list.innerHTML = products.map((p) => `
            <article class="manage-item">
                <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">
                <div class="manage-item-info">
                    <strong>${escapeHtml(p.name)}</strong>
                    <span>${escapeHtml(categoryLabel(p.category))} · ${formatPrice(p.price)}${p.featured ? " · Featured" : ""}</span>
                    <small>${escapeHtml(p.slug)}</small>
                </div>
                <div class="manage-item-actions">
                    <button type="button" data-edit="${escapeHtml(p._id)}">Edit</button>
                    <button type="button" class="danger" data-delete="${escapeHtml(p._id)}">Delete</button>
                </div>
            </article>`).join("");

        list.querySelectorAll("[data-edit]").forEach((btn) =>
            btn.addEventListener("click", () => startEdit(btn.dataset.edit)));
        list.querySelectorAll("[data-delete]").forEach((btn) =>
            btn.addEventListener("click", () => removeProduct(btn.dataset.delete)));
    }

    async function load() {
        try {
            products = await window.HAVEN_API.getProducts();
            render();
        } catch (err) {
            list.innerHTML = "<p>Could not load products.</p>";
            showMessage(err.message, false);
        }
    }

    function startEdit(id) {
        const p = products.find((item) => item._id === id);
        if (!p) return;
        fields.id.value = p._id;
        fields.name.value = p.name;
        fields.slug.value = p.slug;
        fields.category.value = p.category;
        fields.price.value = p.price;
        fields.image.value = p.image;
        fields.description.value = p.description;
        fields.rating.value = p.rating || 0;
        fields.featured.checked = Boolean(p.featured);
        document.getElementById("form-title").textContent = "Edit Product";
        document.getElementById("f-submit").textContent = "Save Changes";
        document.getElementById("f-cancel").hidden = false;
        form.scrollIntoView({ behavior: "smooth" });
    }

    async function removeProduct(id) {
        const p = products.find((item) => item._id === id);
        if (!window.confirm("Delete \"" + (p ? p.name : "this product") + "\" permanently?")) return;
        try {
            await window.HAVEN_API.deleteProduct(id);
            showMessage("Product deleted successfully.", true);
            if (fields.id.value === id) resetForm();
            await load();
        } catch (err) {
            showMessage("Delete failed: " + err.message, false);
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const body = {
            name: fields.name.value.trim(),
            slug: fields.slug.value.trim() || slugify(fields.name.value),
            category: fields.category.value,
            price: Number(fields.price.value),
            image: fields.image.value.trim(),
            description: fields.description.value.trim(),
            rating: Number(fields.rating.value) || 0,
            featured: fields.featured.checked
        };
        if (!body.name || !body.slug || !body.image || !body.description ||
            Number.isNaN(body.price) || body.price < 0) {
            showMessage("Please fill in name, price, image and description.", false);
            return;
        }
        try {
            if (fields.id.value) {
                await window.HAVEN_API.updateProduct(fields.id.value, body);
                showMessage("Product updated successfully.", true);
            } else {
                await window.HAVEN_API.createProduct(body);
                showMessage("Product added successfully.", true);
            }
            resetForm();
            await load();
        } catch (err) {
            showMessage("Save failed: " + err.message, false);
        }
    });

    document.getElementById("f-cancel").addEventListener("click", resetForm);
    load();
});
