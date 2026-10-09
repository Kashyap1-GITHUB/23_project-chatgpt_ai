const mongoose = require("mongoose");

const authschema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    fullname: {
      firstname: {
        type: String,
        required: true,
      },
      lastname: {
        type: String,
        required: true,
      },
    },
  password: { type: String, require:true, unique:true },
},{
    timestamps:true
});


const usermodel = mongoose.model('user',authschema);

module.exports = usermodel