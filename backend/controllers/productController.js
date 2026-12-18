const mongoose = require("mongoose");
const Product = require("../models/Product");

// helper: يحوّل أخطاء mongoose لـ 400
function handleError(err, res) {
    if (err.name === "ValidationError") {
        const errors = Object.values(err.errors).map((e) => e.message);
        return res.status(400).json({ message: "Validation failed", errors });
    }
    if (err.code === 11000) {
        return res.status(400).json({ message: "Duplicate value: " + Object.keys(err.keyValue).join(", ") + " already exists" });
    }
    if (err.name === "CastError") {
        return res.status(400).json({ message: "Invalid value for field: " + err.path });
    }
    return res.status(500).json({ message: err.message });
}

// GET /api/products?category=electronics
exports.getProducts = async (req, res) => {
    try {
        const filter = {};

        if (req.query.category) {
            const category = req.query.category.toLowerCase();
            const allowed = Product.schema.path("category").enumValues;
            if (!allowed.includes(category)) {
                return res.status(400).json({ message: "Invalid category. Allowed: " + allowed.join(", ") });
            }
            filter.category = category;
        }

        if (req.query.featured === "true") filter.featured = true;
        if (req.query.featured === "false") filter.featured = false;

        const products = await Product.find(filter);
        res.status(200).json(products);
    } catch (err) {
        handleError(err, res);
    }
};

// GET /api/products/:id
exports.getProductById = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid product id" });
        }
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(200).json(product);
    } catch (err) {
        handleError(err, res);
    }
};

// POST /api/products
exports.createProduct = async (req, res) => {
    try {
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ message: "Request body is empty" });
        }
        const product = await Product.create(req.body);
        res.status(201).json(product);
    } catch (err) {
        handleError(err, res);
    }
};

// PUT /api/products/:id
exports.updateProduct = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid product id" });
        }
        if (!req.body || Object.keys(req.body).length === 0) {
            return res.status(400).json({ message: "Request body is empty" });
        }
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            returnDocument: "after",
            runValidators: true,
        });
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(200).json(product);
    } catch (err) {
        handleError(err, res);
    }
};

// DELETE /api/products/:id
exports.deleteProduct = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid product id" });
        }
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.status(200).json({ message: "Product deleted successfully", product });
    } catch (err) {
        handleError(err, res);
    }
};