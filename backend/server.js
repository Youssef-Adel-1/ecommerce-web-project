require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const path = require("path");

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/haven";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

// Serve the Phase 1 frontend (repo root) so pages and API share one origin:
// http://localhost:3000/ -> index.html, /products.html, /manage.html, ...
const frontendDir = path.join(__dirname, "..");
["css", "js", "images"].forEach((dir) =>
    app.use("/" + dir, express.static(path.join(frontendDir, dir))));
["index.html", "products.html", "product-details.html", "cart.html",
 "login.html", "register.html", "manage.html"].forEach((page) =>
    app.get("/" + page, (req, res) => res.sendFile(path.join(frontendDir, page))));
app.get("/", (req, res) => res.sendFile(path.join(frontendDir, "index.html")));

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