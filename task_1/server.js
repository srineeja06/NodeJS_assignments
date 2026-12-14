
const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Food menu
const menu = [
    { id: 1, name: "Idli", price: 30 },
    { id: 2, name: "Dosa", price: 50 },
    { id: 3, name: "Poori", price: 40 },
    { id: 4, name: "Meals", price: 80 },
    { id: 5, name: "Fried Rice", price: 70 },
    { id: 6, name: "Juice", price: 25 }
];

// Store orders
let orders = [];
let orderCounter = 1001;

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Get food menu
app.get("/menu", (req, res) => {
    res.status(200).json({ menu });
});

// Generate bill
app.post("/bill", (req, res) => {

    const { studentName, items } = req.body;

    if (typeof studentName !== "string" || !studentName.trim()) {
        return res.status(400).json({
            message: "Student name is required"
        });
    }

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            message: "Please select at least one food item"
        });
    }

    let billItems = [];
    let subtotal = 0;

    for (const selectedItem of items) {

        const food = menu.find(
            item => item.id === Number(selectedItem.id)
        );

        const quantity = Number(selectedItem.quantity);

        if (
            !food ||
            !Number.isInteger(quantity) ||
            quantity <= 0 ||
            quantity > 100
        ) {
            return res.status(400).json({
                message: "Invalid food item or quantity"
            });
        }

        const amount = food.price * quantity;

        billItems.push({
            item: food.name,
            quantity,
            price: food.price,
            amount
        });

        subtotal += amount;
    }

    // GST calculation
    const gst = Number((subtotal * 0.05).toFixed(2));

    // Grand total
    const total = Number((subtotal + gst).toFixed(2));

    // Create order
    const order = {
        orderId: `ORD${orderCounter++}`,
        studentName: studentName.trim(),
        items: billItems,
        subtotal,
        gst,
        total,
        status: "Generated",
        createdAt: new Date().toISOString()
    };

    // Save order
    orders.push(order);

    res.status(201).json({
        message: "Bill generated successfully",
        bill: order
    });
});

// Get all orders
app.get("/orders", (req, res) => {
    res.status(200).json({
        orders
    });
});

// Handle invalid API routes
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Canteen server running at port ${PORT}`);
});
