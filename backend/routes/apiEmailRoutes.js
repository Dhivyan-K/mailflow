
const express = require("express");

const router = express.Router();

const {
  sendSingleEmail,
  sendAllEmails,
} = require("../controllers/apiEmailController");

const apiKeyAuth = require("../middleware/apiKeyAuth");

// API Key Authentication for all routes
router.use(apiKeyAuth);

// Send Single Email
router.post("/send-one", sendSingleEmail);

// Send Multiple Emails
router.post("/send-all", sendAllEmails);

module.exports = router;
