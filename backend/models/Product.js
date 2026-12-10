const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        text: { type: String, required: true, trim: true }
    },
    { _id: false }
);

const productSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
        category: { type: String, required: true, enum: ["electronics", "fashion", "home"] },
        price: { type: Number, required: true, min: 0 },
        image: { type: String, required: true },
        description: { type: String, required: true, trim: true },
        rating: { type: Number, default: 0, min: 0, max: 5 },
        specs: { type: Map, of: String, default: {} },
        reviews: { type: [reviewSchema], default: [] },
        featured: { type: Boolean, default: false }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
