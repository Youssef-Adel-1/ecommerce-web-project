require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./data");

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/haven";

async function seed() {
    await mongoose.connect(MONGO_URI);
    await Product.deleteMany({});
    const inserted = await Product.insertMany(products);
    console.log("Seeded " + inserted.length + " products");
}

seed()
    .catch((err) => {
        console.error("Seeding failed:", err.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.disconnect());
