const express = require("express");
const router = express.Router();

const {
  sendSingleEmail,
  sendAllEmails,
} = require("../controllers/emailController");

router.post("/send-one", sendSingleEmail);
router.post("/send-all", sendAllEmails);

module.exports = router;