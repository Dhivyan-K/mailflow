
const mongoose = require("mongoose");

const apiKeySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    apiKey: {
      type: String,
      required: true,
      unique: true,
    },

    smtpConfig: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SMTPConfig",
      required: true,
    },

    lastUsedAt: {
      type: Date,
      default: null,
    },

    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.models.APIKey ||
  mongoose.model("APIKey", apiKeySchema);
