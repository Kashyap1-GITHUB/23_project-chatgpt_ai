const express = require('express');
const app = express();
const cookieParser = require('cookie-parser');
const authroute = require('./routes/auth.route');
const chatroute = require('./routes/chat.route');



app.use(express.json());
app.use(cookieParser())


app.use("/api/auth",authroute)
app.use("/api",chatroute)



module.exports = app;