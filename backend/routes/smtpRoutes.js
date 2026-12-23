const express = require("express");
const router = express.Router();

const {
  saveSMTP,
  getSMTP,
} = require("../controllers/smtpController");

router.post("/save", saveSMTP);
router.get("/config", getSMTP);

module.exports = router;