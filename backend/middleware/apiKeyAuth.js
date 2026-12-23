
const APIKey = require("../models/APIKey");

const apiKeyAuth = async (req, res, next) => {
  try {
    // Get API key from Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "API Key is required",
      });
    }

    const apiKey = authHeader.split(" ")[1];

    // Find API key in MongoDB
    const keyRecord = await APIKey.findOne({
      apiKey,
      revokedAt: null,
    });

    if (!keyRecord) {
      return res.status(401).json({
        success: false,
        message: "Invalid or Revoked API Key",
      });
    }

    // Update last used date
    keyRecord.lastUsedAt = new Date();
    await keyRecord.save();

    // Attach API key details to request
    req.apiKey = keyRecord;

    next();

  } catch (error) {
    console.error("API Key Authentication Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "API Key Authentication Failed",
    });
  }
};

module.exports = apiKeyAuth;
