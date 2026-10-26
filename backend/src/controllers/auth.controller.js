
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
const usermodel = require("../models/auth.model");

const isProduction =
  process.env.NODE_ENV === "production" ||
  process.env.FRONTEND_URL?.startsWith("https://");

const authCookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
};

async function ragister(req, res) {
  try {
    const {
      fullname: { firstname, lastname },
      email,
      password,
    } = req.body;

    const hashcode = await bcryptjs.hash(password, 10);

    const user = await usermodel.create({
      email: email,
      fullname: { firstname, lastname },
      password: hashcode,
    });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    console.log(token);

    res.cookie("token", token, authCookieOptions);

    res.status(201).json({
      message: "user created successfully",
      user: user,
    });
  } catch (error) {
    res.status(409).json({
      error: error,
    });
  }
}

async function login(req, res) {
  try {

    const { email, password } = req.body;

    const user = await usermodel.findOne({
      email: email,
    });

    if (!user) {
      return res.status(409).json({
        message: "user not ragister",
      });
    }

    const isMatch = await bcryptjs.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "plz Enter valid password",
      });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.cookie("token", token, authCookieOptions);

    res.status(200).json({
      message: "login succesfully",
      user: user,
    });
  } catch (error) {
    res.status(401).json({
      message: "Authentication is required/invalid",
      error: error.message,
    });
  }
}

module.exports = { ragister, login };
