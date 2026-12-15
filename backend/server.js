require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Product = require("./models/Product");
const Order = require("./models/Order");

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/haven";

const app = express();

app.use(cors());
app.use(express.json());

function slugify(text) {
    return String(text || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function handleMongooseError(res, err) {
    if (err.name === "ValidationError" || err.name === "CastError") {
        return res.status(400).json({ error: err.message });
    }
    if (err.code === 11000) {
        return res.status(400).json({ error: "Duplicate value: a record with this unique field already exists." });
    }
    return res.status(500).json({ error: "Internal server error" });
}

// --- Products API (Main Collection) ---

app.get("/api/products", async (req, res) => {
    try {
        const filter = {};
        if (req.query.category && req.query.category !== "all") {
            filter.category = String(req.query.category).toLowerCase().trim();
        }
        if (req.query.featured === "true") {
            filter.featured = true;
        }
        if (req.query.search) {
            const regex = new RegExp(String(req.query.search).trim(), "i");
            filter.$or = [{ name: regex }, { description: regex }];
        }

        const products = await Product.find(filter).sort({ createdAt: 1 });
        res.json(products);
    } catch (err) {
        handleMongooseError(res, err);
    }
});

app.get("/api/products/:id", async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid product ID" });
        }

        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.json(product);
    } catch (err) {
        handleMongooseError(res, err);
    }
});

app.post("/api/products", async (req, res) => {
    try {
        const payload = { ...req.body };
        if (!payload.slug && payload.name) {
            payload.slug = slugify(payload.name) + "-" + Date.now().toString(36);
        }

        const product = await Product.create(payload);
        res.status(201).json(product);
    } catch (err) {
        handleMongooseError(res, err);
    }
});

app.put("/api/products/:id", async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid product ID" });
        }

        const product = await Product.findByIdAndUpdate(id, req.body, {
            new: true,
            runValidators: true
        });
        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.json(product);
    } catch (err) {
        handleMongooseError(res, err);
    }
});

app.delete("/api/products/:id", async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ error: "Invalid product ID" });
        }

        const product = await Product.findByIdAndDelete(id);
        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.json({ message: "Product deleted", product });
    } catch (err) {
        handleMongooseError(res, err);
    }
});

// --- Orders API (Second Collection) ---

app.get("/api/orders", async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        handleMongooseError(res, err);
    }
});

app.post("/api/orders", async (req, res) => {
    try {
        const payload = { ...req.body };
        if (!payload.orderNumber) {
            payload.orderNumber = "#HVN-" + Math.floor(100000 + Math.random() * 900000);
        }

        const order = await Order.create(payload);
        res.status(201).json(order);
    } catch (err) {
        handleMongooseError(res, err);
    }
});

// Serve static frontend files when accessed through Express
app.use(express.static(path.join(__dirname, "..")));

mongoose
    .connect(MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB");
        app.listen(PORT, () => {
            console.log("Server running on http://localhost:" + PORT);
        });
    })
    .catch((err) => {
        console.error("Could not connect to MongoDB:", err.message);
        process.exit(1);
    });
