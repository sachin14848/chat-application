const express = require("express");
const { getEmail } = require("../controllers/user");
const authentication = require("../middleware/auth-middleware");

const router = express.Router();

router.get("/email", authentication.authentication, getEmail);

module.exports = router;
