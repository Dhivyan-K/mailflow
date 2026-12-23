const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const smtpRoutes = require("./routes/smtpRoutes");
const emailRoutes = require("./routes/emailRoutes");
const apiKeyRoutes = require("./routes/apiKeyRoutes");
const apiEmailRoutes = require("./routes/apiEmailRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/smtp", smtpRoutes);
app.use("/api/email", emailRoutes);
app.use("/api/keys", apiKeyRoutes);
app.use("/api/v1/email", apiEmailRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("MailFlow Backend is Running!");
});

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();