const mongoose = require("mongoose");

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const customerSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, lowercase: true, match: emailPattern },
        phone: { type: String, required: true, trim: true },
        address: { type: String, required: true, trim: true },
        city: { type: String, required: true, trim: true }
    },
    { _id: false }
);

const orderItemSchema = new mongoose.Schema(
    {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true, min: 0 },
        image: { type: String },
        quantity: { type: Number, required: true, min: 1, max: 10 }
    },
    { _id: false }
);

const totalsSchema = new mongoose.Schema(
    {
        subtotal: { type: Number, required: true, min: 0 },
        discount: { type: Number, default: 0, min: 0 },
        shipping: { type: Number, default: 0, min: 0 },
        total: { type: Number, required: true, min: 0 }
    },
    { _id: false }
);

function hasItems(items) {
    return items.length > 0;
}

const orderSchema = new mongoose.Schema(
    {
        orderNumber: { type: String, required: true, unique: true },
        customer: { type: customerSchema, required: true },
        items: {
            type: [orderItemSchema],
            validate: { validator: hasItems, message: "Order needs at least one item" }
        },
        paymentMethod: {
            type: String,
            required: true,
            enum: ["Cash on Delivery", "Credit / Debit Card"]
        },
        promoCode: { type: String, default: null },
        totals: { type: totalsSchema, required: true }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
