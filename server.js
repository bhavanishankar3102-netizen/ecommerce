require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const Product = require("./models/Product");
const Order = require("./models/Order");

const app = express();

app.use(express.json());
app.use(express.static("public"));

let mongoConnected = false;

async function connectDB() {
    if (mongoConnected) {
        return;
    }

    await mongoose.connect(process.env.MONGODB_URI);
    mongoConnected = true;

    console.log("MongoDB connected successfully!");
}

// Make sure MongoDB is connected before API requests
app.use(async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);

        res.status(500).json({
            message: "Database connection failed."
        });
    }
});

// Home page
app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

// Get all products
app.get("/api/products", async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Add a product
app.post("/api/products", async (req, res) => {
    try {
        const product = new Product(req.body);
        const savedProduct = await product.save();

        res.status(201).json(savedProduct);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Place an order and reduce stock
app.post("/api/orders", async (req, res) => {
    try {
        const {
            customerName,
            customerPhone,
            customerAddress,
            items,
            total
        } = req.body;

        if (
            !customerName ||
            !customerPhone ||
            !customerAddress ||
            !items ||
            items.length === 0
        ) {
            return res.status(400).json({
                message: "Please provide all order details."
            });
        }

        for (const item of items) {
            const product = await Product.findById(item.productId);

            if (!product) {
                return res.status(404).json({
                    message: `Product not found: ${item.name}`
                });
            }

            if (product.stock < item.quantity) {
                return res.status(400).json({
                    message: `Not enough stock for ${product.name}.`
                });
            }
        }

        for (const item of items) {
            await Product.findByIdAndUpdate(
                item.productId,
                {
                    $inc: {
                        stock: -item.quantity
                    }
                }
            );
        }

        const order = new Order({
            customerName,
            customerPhone,
            customerAddress,
            items,
            total
        });

        const savedOrder = await order.save();

        res.status(201).json({
            message: "Order placed successfully!",
            order: savedOrder
        });

    } catch (error) {
        console.error("Order error:", error);

        res.status(500).json({
            message: "Failed to place order."
        });
    }
});

// Get all orders
app.get("/api/orders", async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });

        res.json(orders);
    } catch (error) {
        console.error("Error loading orders:", error);

        res.status(500).json({
            message: "Failed to load orders."
        });
    }
});

// Delete a product
app.delete("/api/products/:id", async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(req.params.id);

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        res.json({
            message: "Product deleted successfully!"
        });

    } catch (error) {
        console.error("Delete product error:", error);

        res.status(500).json({
            message: "Failed to delete product."
        });
    }
});

// Update a product
app.put("/api/products/:id", async (req, res) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        res.json(updatedProduct);

    } catch (error) {
        console.error("Update product error:", error);

        res.status(400).json({
            message: error.message
        });
    }
});

// Start local server only when running this file directly
if (require.main === module) {
    connectDB()
        .then(() => {
            app.listen(3000, () => {
                console.log(
                    "Server running at http://localhost:3000"
                );
            });
        })
        .catch(error => {
            console.error(
                "MongoDB connection failed:",
                error.message
            );
        });
}

module.exports = app;