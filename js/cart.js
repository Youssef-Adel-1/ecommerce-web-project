document.addEventListener("DOMContentLoaded", () => {
    const API_BASE = window.HAVEN?.API_BASE ?? (window.location.port === "3000" ? "" : "http://localhost:3000");
    const FREE_SHIPPING_THRESHOLD = 200;
    const FLAT_SHIPPING_FEE = 15;
    const PROMO_CODE = "HAVEN10";
    const PROMO_RATE = 0.1;

    let promoApplied = false;
    let formPreFilled = false;

    const cartWorkspace = document.getElementById("cart-workspace");
    const cartItemsList = document.getElementById("cart-items-list");
    const cartEmpty = document.getElementById("cart-empty");
    const clearCartBtn = document.getElementById("clear-cart-btn");
    const orderConfirmation = document.getElementById("order-confirmation");

    const promoInput = document.getElementById("promo-input");
    const applyPromoBtn = document.getElementById("apply-promo-btn");
    const promoFeedback = document.getElementById("promo-feedback");

    const summaryCount = document.getElementById("summary-count");
    const summarySubtotal = document.getElementById("summary-subtotal");
    const shippingHint = document.getElementById("shipping-hint");
    const summaryShipping = document.getElementById("summary-shipping");
    const discountRow = document.getElementById("discount-row");
    const summaryDiscount = document.getElementById("summary-discount");
    const summaryTotal = document.getElementById("summary-total");

    const authGate = document.getElementById("checkout-auth-gate");
    const checkoutForm = document.getElementById("checkout-form");
    const checkoutUserName = document.getElementById("checkout-user-name");
    const checkoutMessage = document.getElementById("checkout-message");

    const shipName = document.getElementById("ship-name");
    const shipEmail = document.getElementById("ship-email");
    const shipPhone = document.getElementById("ship-phone");
    const shipAddress = document.getElementById("ship-address");
    const shipCity = document.getElementById("ship-city");
    const paymentMethod = document.getElementById("payment-method");
    const cardFields = document.getElementById("card-fields");
    const cardNumber = document.getElementById("card-number");
    const cardExpiry = document.getElementById("card-expiry");
    const cardCvv = document.getElementById("card-cvv");

    function formatPrice(value) {
        return "$" + Number(value).toFixed(2);
    }

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = String(text ?? "");
        return div.innerHTML;
    }

    function calculateTotals(cart) {
        const itemCount = cart.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
        const subtotal = cart.reduce(
            (sum, item) => sum + Number(item.price) * Number(item.quantity),
            0
        );
        const discount = promoApplied ? subtotal * PROMO_RATE : 0;
        const discountedSubtotal = Math.max(0, subtotal - discount);
        const shipping =
            subtotal === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
                ? 0
                : FLAT_SHIPPING_FEE;
        const total = discountedSubtotal + shipping;

        return { itemCount, subtotal, discount, shipping, total };
    }

    function updateSummary(cart) {
        const { itemCount, subtotal, discount, shipping, total } = calculateTotals(cart);

        summaryCount.textContent = itemCount === 1 ? "1 item" : `${itemCount} items`;
        summarySubtotal.textContent = formatPrice(subtotal);

        if (shipping === 0) {
            summaryShipping.textContent = "Free";
            shippingHint.textContent = "(Free shipping)";
        } else {
            summaryShipping.textContent = formatPrice(shipping);
            shippingHint.textContent = `(Free over $${FREE_SHIPPING_THRESHOLD})`;
        }

        if (promoApplied && discount > 0) {
            discountRow.hidden = false;
            summaryDiscount.textContent = "-" + formatPrice(discount);
        } else {
            discountRow.hidden = true;
        }

        summaryTotal.textContent = formatPrice(total);
    }

    function updateCheckoutAuthState() {
        const user = window.HAVEN?.getCurrentUser();

        if (!user) {
            authGate.hidden = false;
            checkoutForm.hidden = true;
            return;
        }

        authGate.hidden = true;
        checkoutForm.hidden = false;
        checkoutUserName.textContent = user.fullName || user.email;

        if (!formPreFilled) {
            shipName.value = user.fullName || "";
            shipEmail.value = user.email || "";
            shipPhone.value = user.phone || "";
            formPreFilled = true;
        }
    }

    function renderCart() {
        const cart = window.HAVEN ? window.HAVEN.getCart() : [];

        if (!orderConfirmation.hidden) {
            return;
        }

        if (cart.length === 0) {
            cartWorkspace.hidden = true;
            clearCartBtn.hidden = true;
            cartEmpty.hidden = false;
            return;
        }

        cartEmpty.hidden = true;
        cartWorkspace.hidden = false;
        clearCartBtn.hidden = false;

        cartItemsList.innerHTML = cart
            .map((item) => {
                const itemId = String(item._id || item.id || "");
                const qty = Math.max(1, Math.min(10, Number(item.quantity) || 1));
                const lineTotal = Number(item.price) * qty;
                return `
                    <article class="cart-item" data-id="${escapeHtml(itemId)}">
                        <a class="cart-item-img" href="product-details.html?id=${encodeURIComponent(itemId)}">
                            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">
                        </a>
                        <div class="cart-item-info">
                            <span class="cart-item-cat">${escapeHtml(item.category || "Item")}</span>
                            <a class="cart-item-name" href="product-details.html?id=${encodeURIComponent(itemId)}">${escapeHtml(item.name)}</a>
                            <span class="cart-item-unit">${formatPrice(item.price)} each</span>
                        </div>
                        <div class="cart-item-controls">
                            <span class="cart-item-subtotal">${formatPrice(lineTotal)}</span>
                            <div class="cart-qty-box">
                                <button type="button" class="qty-minus" aria-label="Decrease quantity">−</button>
                                <input type="number" class="qty-input" value="${qty}" min="1" max="10" aria-label="Quantity">
                                <button type="button" class="qty-plus" aria-label="Increase quantity">+</button>
                            </div>
                            <button type="button" class="cart-remove-btn">Remove</button>
                        </div>
                    </article>
                `;
            })
            .join("");

        updateSummary(cart);
        updateCheckoutAuthState();
    }

    function updateItemQuantity(productId, nextQty) {
        const cart = window.HAVEN.getCart();
        const item = cart.find((entry) => String(entry._id || entry.id) === String(productId));
        if (!item) return;

        const clamped = Math.max(1, Math.min(10, Number.parseInt(nextQty, 10) || 1));
        item.quantity = clamped;
        window.HAVEN.saveCart(cart);
        renderCart();
    }

    function removeItem(productId) {
        const cart = window.HAVEN.getCart();
        const removed = cart.find((entry) => String(entry._id || entry.id) === String(productId));
        const updated = cart.filter((entry) => String(entry._id || entry.id) !== String(productId));
        window.HAVEN.saveCart(updated);
        renderCart();
        if (removed) {
            window.HAVEN.showToast(`${removed.name} removed from cart.`);
        }
    }

    cartItemsList.addEventListener("click", (event) => {
        const card = event.target.closest(".cart-item");
        if (!card) return;
        const id = card.dataset.id;
        const input = card.querySelector(".qty-input");

        if (event.target.classList.contains("qty-minus")) {
            const current = Number(input.value) || 1;
            if (current <= 1) {
                removeItem(id);
            } else {
                updateItemQuantity(id, current - 1);
            }
        } else if (event.target.classList.contains("qty-plus")) {
            updateItemQuantity(id, (Number(input.value) || 1) + 1);
        } else if (event.target.classList.contains("cart-remove-btn")) {
            removeItem(id);
        }
    });

    cartItemsList.addEventListener("change", (event) => {
        if (!event.target.classList.contains("qty-input")) return;
        const card = event.target.closest(".cart-item");
        if (!card) return;
        updateItemQuantity(card.dataset.id, event.target.value);
    });

    clearCartBtn.addEventListener("click", () => {
        window.HAVEN.saveCart([]);
        promoApplied = false;
        promoInput.value = "";
        promoFeedback.textContent = "";
        promoFeedback.className = "promo-feedback";
        renderCart();
        window.HAVEN.showToast("Your cart has been cleared.");
    });

    applyPromoBtn.addEventListener("click", () => {
        const code = promoInput.value.trim().toUpperCase();
        if (!code) {
            promoApplied = false;
            promoFeedback.textContent = "Please enter a promo code.";
            promoFeedback.className = "promo-feedback err";
        } else if (code === PROMO_CODE) {
            promoApplied = true;
            promoFeedback.textContent = "HAVEN10 applied — 10% discount unlocked!";
            promoFeedback.className = "promo-feedback ok";
        } else {
            promoApplied = false;
            promoFeedback.textContent = "Invalid promo code. Try HAVEN10.";
            promoFeedback.className = "promo-feedback err";
        }
        updateSummary(window.HAVEN.getCart());
    });

    paymentMethod.addEventListener("change", () => {
        cardFields.hidden = paymentMethod.value !== "Credit / Debit Card";
    });

    cardNumber.addEventListener("input", () => {
        const digits = cardNumber.value.replace(/\D/g, "").slice(0, 16);
        cardNumber.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    });

    cardExpiry.addEventListener("input", () => {
        const digits = cardExpiry.value.replace(/\D/g, "").slice(0, 4);
        cardExpiry.value =
            digits.length > 2 ? digits.slice(0, 2) + "/" + digits.slice(2) : digits;
    });

    function showCheckoutError(msg) {
        checkoutMessage.textContent = msg;
        checkoutMessage.className = "checkout-message error";
    }

    function clearCheckoutError() {
        checkoutMessage.textContent = "";
        checkoutMessage.className = "checkout-message";
    }

    checkoutForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        clearCheckoutError();

        const user = window.HAVEN.getCurrentUser();
        if (!user) {
            updateCheckoutAuthState();
            return;
        }

        const cart = window.HAVEN.getCart();
        if (cart.length === 0) {
            renderCart();
            return;
        }

        const name = shipName.value.trim();
        const email = shipEmail.value.trim();
        const phone = shipPhone.value.trim();
        const address = shipAddress.value.trim();
        const city = shipCity.value.trim();
        const payment = paymentMethod.value;

        if (!name || !email || !phone || !address || !city) {
            showCheckoutError("Please fill in all delivery fields.");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showCheckoutError("Please enter a valid email address.");
            return;
        }

        const phoneDigits = phone.replace(/\D/g, "");
        if (phoneDigits.length < 10) {
            showCheckoutError("Please enter a valid phone number.");
            return;
        }

        if (payment === "Credit / Debit Card") {
            const digits = cardNumber.value.replace(/\D/g, "");
            const expiry = cardExpiry.value.trim();
            const cvv = cardCvv.value.replace(/\D/g, "");

            if (digits.length < 13 || digits.length > 16) {
                showCheckoutError("Please enter a valid card number.");
                return;
            }
            if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
                showCheckoutError("Please enter a valid card expiry (MM/YY).");
                return;
            }
            if (cvv.length < 3 || cvv.length > 4) {
                showCheckoutError("Please enter a valid 3 or 4 digit CVV.");
                return;
            }
        }

        const totals = calculateTotals(cart);
        const fullAddress = `${address}, ${city}`;

        const orderPayload = {
            customer: { name, email, phone, address, city },
            items: cart.map((item) => ({
                product: item._id || item.id,
                name: item.name,
                price: Number(item.price),
                image: item.image,
                quantity: Math.max(1, Math.min(10, Number(item.quantity) || 1))
            })),
            paymentMethod: payment,
            promoCode: promoApplied ? PROMO_CODE : null,
            totals: {
                subtotal: totals.subtotal,
                discount: totals.discount,
                shipping: totals.shipping,
                total: totals.total
            }
        };

        const submitBtn = checkoutForm.querySelector('button[type="submit"]');
        if (submitBtn) submitBtn.disabled = true;

        let createdOrder;
        try {
            const res = await fetch(`${API_BASE}/api/orders`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(orderPayload)
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                showCheckoutError(data.error || "Could not place your order. Please try again.");
                return;
            }
            createdOrder = data;
        } catch {
            showCheckoutError("Cannot reach the server. Please make sure the backend is running.");
            return;
        } finally {
            if (submitBtn) submitBtn.disabled = false;
        }

        const orderId = createdOrder.orderNumber || "#HVN-000000";

        window.HAVEN.saveCart([]);
        cartWorkspace.hidden = true;
        clearCartBtn.hidden = true;
        cartEmpty.hidden = true;

        document.getElementById("confirm-title").textContent = `Thank you, ${name}!`;
        document.getElementById("confirm-subtitle").textContent =
            `A confirmation has been prepared for ${email}. Your order is on its way.`;
        document.getElementById("confirm-order-id").textContent = orderId;
        document.getElementById("confirm-address").textContent = fullAddress;
        document.getElementById("confirm-payment").textContent = payment;
        document.getElementById("confirm-total").textContent = formatPrice(totals.total);

        orderConfirmation.hidden = false;
        window.HAVEN.showToast(`Order ${orderId} placed successfully!`);
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    renderCart();
});
