const express = require("express");
const middleware = require("../middlewares/authuser.middlare");
const create = require("../controllers/chat.controller");
const chatroute = express.Router();


chatroute.post('/chat',middleware.authuser,create.chat)
chatroute.get('/getChats',middleware.authuser,create.getChats)
chatroute.get('/message/getChathistory/:chatId',middleware.authuser,create.getChathistory)



module.exports = chatroute
