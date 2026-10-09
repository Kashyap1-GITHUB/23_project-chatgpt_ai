const express = require("express");
const { ragister, login } = require("../controllers/auth.controller");

const authroute = express.Router();

authroute.post("/ragister", ragister);
authroute.post("/login", login);

module.exports = authroute;
