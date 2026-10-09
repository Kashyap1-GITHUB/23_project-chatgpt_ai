const mongoose = require("mongoose");

function connectdb() {
  mongoose
    .connect(process.env.DATABASE_URL)
    .then(() => {
      console.log("DB connected suessfully");
    })
    .catch((err) => {
      console.log("connecting Error", err);
    });
}


module.exports = connectdb;