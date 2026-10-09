const mongoose = require("mongoose");

const chatschema = new mongoose.Schema({
 title:{ type: String, required: true, unique: true },
 user:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"user"
 },
 interactionId: {
    type: String,
    default: null
}
},{
    timestamps:true
});


const chatmodel = new mongoose.model("chat",chatschema);


module.exports = chatmodel