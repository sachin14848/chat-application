const express = require("express");

const {
  predictiveTyping,
  smartReplies,
} = require("../controllers/ai.controller");

const router = express.Router();

// Add your authentication middleware here.
router.post("/predictive-typing", predictiveTyping);
router.post("/smart-replies", smartReplies);

module.exports = router;
