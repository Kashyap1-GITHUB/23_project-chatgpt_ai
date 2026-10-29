const chatmodel = require("../models/chat.model");
const messagemodel = require("../models/message.model");

async function chat(req, res) {
    try {
        const user = req.user
        const userId = req.userId
        const { title } = req.body;

        if (!title) {
            return res.status(404).json({
                message: "Resource does not exist"
            })
        }

        const chatTitle = await chatmodel.create({
            title: title,
            user: {
                _id: userId
            }
        })

        res.status(201).json({
            message: "New resource created",
            createtitle: chatTitle
        })

    } catch (error) {
        return res.status(409).json({
            message: "Request conflicts with current resource state",
            error: error.message,
        });
    }

}

async function getChats(req, res) {
    try {
        const chats = await chatmodel.find({ user: req.userId });
        res.status(200).json({
            message: "Resources retrieved",
            chats: chats
        });
    } catch (error) {
        return res.status(409).json({
            message: "Request conflicts with current resource state",
            error: error.message,
        });
    }
}

async function getChathistory(req, res) {
    try {
        const userId = req.userId;
        const chatId = req.params.chatId;

        const chatHistory = await messagemodel.find({
            chat: chatId,
            user: userId
        }).sort({ createdAt: 1 }); 
        
        res.status(200).json({
            message: "Chat history retrieved",
            chatHistory: chatHistory
        });
    } catch (error) {
        return res.status(409).json({
            message: "Request conflicts with current resource state",
            error: error.message,
        });
    }
}


module.exports = {
    chat,
    getChats,
    getChathistory
}