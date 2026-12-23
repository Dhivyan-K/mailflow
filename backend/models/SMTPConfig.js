const mongoose = require("mongoose");

const smtpConfigSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    trim: true,
  },
  appPassword: {
    type: String,
    required: true,
  },
  host: {
    type: String,
    required: true,
  },
  port: {
    type: Number,
    required: true,
  },
});

module.exports =
  mongoose.models.SMTPConfig ||
  mongoose.model("SMTPConfig", smtpConfigSchema);
