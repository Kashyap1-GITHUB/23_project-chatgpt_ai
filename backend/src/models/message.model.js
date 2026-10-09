const mongoose = require("mongoose");


const messgeschema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    },
    chat: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "chat"
    },
    content: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ["user_input","model_output"],
        default: "user_input"
    }

})

const messagemodel = new mongoose.model("meassge", messgeschema)

module.exports = messagemodel