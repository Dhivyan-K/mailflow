const express = require("express");

const router = express.Router();

const {
    generateAPIKey,
    getAllAPIKeys,
    deleteAPIKey,
} = require("../controllers/apiKeyController");

// Generate new API Key
router.post("/generate", generateAPIKey);

// Get all API Keys
router.get("/", getAllAPIKeys);

// Delete API Key
router.delete("/:id", deleteAPIKey);

module.exports = router;
