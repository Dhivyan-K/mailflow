const crypto = require("crypto");
const APIKey = require("../models/APIKey");
const SMTPConfig = require("../models/SMTPConfig");
const nodemailer = require("nodemailer");

// Generate API Key
const generateAPIKey = async (req, res) => {
  try {
    const { name, email, appPassword } = req.body;

    if (!name || !email || !appPassword) {
      return res.status(400).json({
        success: false,
        message: "Name, Email and App Password are required",
      });
    }

    // Create SMTP transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: email,
        pass: appPassword,
      },
    });

    // Verify Gmail credentials
    await transporter.verify();

    // Save SMTP configuration
    const smtpConfig = await SMTPConfig.findOneAndUpdate(
      { email },
      {
        email,
        appPassword,
        host: "smtp.gmail.com",
        port: 587,
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    // Generate unique API Key
    const apiKey = `mf_live_${crypto.randomBytes(32).toString("hex")}`;

    // Save API Key
    const newAPIKey = await APIKey.create({
      name,
      apiKey,
      smtpConfig: smtpConfig._id,
    });

    res.status(201).json({
      success: true,
      message: "API Key Generated Successfully",
      data: {
        id: newAPIKey._id,
        name: newAPIKey.name,
        apiKey: newAPIKey.apiKey,
        createdAt: newAPIKey.createdAt,
      },
    });

  } catch (error) {
    console.error("Generate API Key Error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All API Keys
const getAllAPIKeys = async (req, res) => {
  try {
    const apiKeys = await APIKey.find({
      revokedAt: null,
    })
      .populate("smtpConfig", "email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: apiKeys.length,
      data: apiKeys,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete API Key
const deleteAPIKey = async (req, res) => {
  try {
    const { id } = req.params;

    const apiKey = await APIKey.findByIdAndDelete(id);

    if (!apiKey) {
      return res.status(404).json({
        success: false,
        message: "API Key Not Found",
      });
    }

    res.status(200).json({
      success: true,
      message: "API Key Deleted Successfully",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  generateAPIKey,
  getAllAPIKeys,
  deleteAPIKey,
};
