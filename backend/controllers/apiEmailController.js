
const SMTPConfig = require("../models/SMTPConfig");
const nodemailer = require("nodemailer");

// Create Transporter using API Key's SMTP Config
const createTransporter = async (apiKeyRecord) => {
  const config = await SMTPConfig.findById(
    apiKeyRecord.smtpConfig
  );

  if (!config) {
    throw new Error("SMTP Configuration Not Found");
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: false,
    auth: {
      user: config.email,
      pass: config.appPassword,
    },
  });

  return {
    transporter,
    senderEmail: config.email,
  };
};

// Send Single Email using API Key
const sendSingleEmail = async (req, res) => {
  try {
    const { email, subject, content } = req.body;

    if (!email || !subject || !content) {
      return res.status(400).json({
        success: false,
        message: "Email, Subject and Content are required",
      });
    }

    const { transporter, senderEmail } =
      await createTransporter(req.apiKey);

    await transporter.sendMail({
      from: senderEmail,
      to: email,
      subject,
      text: content,
    });

    res.status(200).json({
      success: true,
      email,
      status: "Sent",
      message: "Email Sent Successfully",
    });
  } catch (error) {
    console.error("API Single Email Error:", error.message);

    res.status(500).json({
      success: false,
      status: "Failed",
      message: error.message,
    });
  }
};

// Send Multiple Emails using API Key
const sendAllEmails = async (req, res) => {
  try {
    const { recipients } = req.body;

    if (!Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Recipients are required",
      });
    }

    const { transporter, senderEmail } =
      await createTransporter(req.apiKey);

    const results = [];

    for (const recipient of recipients) {
      const { email, subject, content } = recipient;

      if (!email || !subject || !content) {
        results.push({
          email: email || "Unknown",
          status: "Failed",
          message: "Missing email, subject or content",
        });

        continue;
      }

      try {
        await transporter.sendMail({
          from: senderEmail,
          to: email,
          subject,
          text: content,
        });

        results.push({
          email,
          status: "Sent",
          message: "Email sent successfully",
        });
      } catch (error) {
        results.push({
          email,
          status: "Failed",
          message: error.message,
        });
      }
    }

    const sent = results.filter(
      (item) => item.status === "Sent"
    ).length;

    const failed = results.filter(
      (item) => item.status === "Failed"
    ).length;

    res.status(200).json({
      success: true,
      message: "Email processing completed",
      total: results.length,
      sent,
      failed,
      results,
    });
  } catch (error) {
    console.error("API Send All Error:", error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  sendSingleEmail,
  sendAllEmails,
};
