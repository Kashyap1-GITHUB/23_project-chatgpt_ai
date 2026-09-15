const jwt = require("jsonwebtoken");
const authmodel = require("../models/auth.model");

async function authuser(req, res, next) {
    try {
        const { token } = req.cookies;

        if (!token) {
            return res.status(401).json({
                message: "user not login"
            })
        }

        const data = jwt.verify(token, process.env.JWT_SECRET)


        const user = await authmodel.findOne({
            _id: data.id
        })

        if (!user) {
            return res.status(401).json({
                message: "User not found",
            })
        }

        req.user = user
        req.userId = data.id
        next()
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token",
            error: error.message,
        });
    }
}

module.exports = { authuser }