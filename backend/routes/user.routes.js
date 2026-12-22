const express = require("express");
const { getEmail, getAllUser } = require("../controllers/user.controller");
const authentication = require("../middleware/auth-middleware");

const router = express.Router();

router.get("/", authentication.authentication, getAllUser);
router.get("/email", authentication.authentication, getEmail);

module.exports = router;
