const express = require('express');
const app = express();
const cookieParser = require('cookie-parser');
const cors = require('cors');
const authroute = require('./routes/auth.route');
const chatroute = require('./routes/chat.route');

const frontendOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(cors({
    origin: frontendOrigin,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());


app.use("/api/auth", authroute);
app.use("/api", chatroute);



module.exports = app;