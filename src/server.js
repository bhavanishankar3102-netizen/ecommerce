const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

app.get("/api", (req, res) => {
    res.json({ message: "E-Commerce API is running!" });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});