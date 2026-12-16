const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");

// GET /api/orders
exports.getOrders = async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.status(200).json(orders);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// POST /api/orders
// Body: { customer: {name,email,phone,address,city},
//         items: [{ product: "<product _id>", quantity: 1 }],
//         paymentMethod: "Cash on Delivery" | "Credit / Debit Card" }
// Prices and totals are calculated on the server from the database.
exports.createOrder = async (req, res) => {
    try {
        const { customer, items, paymentMethod, promoCode } = req.body || {};

        if (!customer || !Array.isArray(items) || items.length === 0 || !paymentMethod) {
            return res.status(400).json({ message: "customer, items and paymentMethod are required" });
        }

        const orderItems = [];
        let subtotal = 0;

        for (const item of items) {
            const quantity = Number(item.quantity) || 1;
            if (!mongoose.isValidObjectId(item.product)) {
                return res.status(400).json({ message: "Invalid product id: " + item.product });
            }
            if (quantity < 1 || quantity > 10) {
                return res.status(400).json({ message: "Quantity must be between 1 and 10" });
            }
            const product = await Product.findById(item.product);
            if (!product) {
                return res.status(404).json({ message: "Product not found: " + item.product });
            }
            orderItems.push({
                product: product._id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity,
            });
            subtotal += product.price * quantity;
        }

        const order = await Order.create({
            orderNumber: "HAVEN-" + Date.now().toString(36).toUpperCase(),
            customer,
            items: orderItems,
            paymentMethod,
            promoCode: promoCode || null,
            totals: { subtotal, discount: 0, shipping: 0, total: subtotal },
        });
        res.status(201).json(order);
    } catch (err) {
        if (err.name === "ValidationError") {
            const errors = Object.values(err.errors).map((e) => e.message);
            return res.status(400).json({ message: "Validation failed", errors });
        }
        if (err.name === "CastError") {
            return res.status(400).json({ message: "Invalid value for field: " + err.path });
        }
        res.status(500).json({ message: err.message });
    }
};
