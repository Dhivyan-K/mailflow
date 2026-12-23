const SMTPConfig = require("../models/SMTPConfig");
const nodemailer = require("nodemailer");

// Save SMTP Configuration
const saveSMTP = async (req, res) => {
  try {
    const { email, appPassword } = req.body;

    if (!email || !appPassword) {
      return res.status(400).json({
        success: false,
        message: "Email and App Password are required",
      });
    }

    const config = await SMTPConfig.findOneAndUpdate(
      {},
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

    res.status(200).json({
      success: true,
      message: "SMTP Configuration Saved Successfully",
      email: config.email,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get SMTP Configuration Status
const getSMTP = async (req, res) => {
  try {
    const config = await SMTPConfig.findOne();

    if (!config) {
      return res.status(404).json({
        success: false,
        message: "SMTP Configuration Not Found",
      });
    }

    res.status(200).json({
      success: true,
      configured: true,
      email: config.email,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  saveSMTP,
  getSMTP,
};