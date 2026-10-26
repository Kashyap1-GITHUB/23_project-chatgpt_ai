const express = require('express');
const app = express();
const cookieParser = require('cookie-parser');
const cors = require('cors');
const authroute = require('./routes/auth.route');
const chatroute = require('./routes/chat.route');
const path = require('path');

const frontendOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';

app.use(cors({
    origin: frontendOrigin,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '../frontend/dist')));


app.use("/api/auth", authroute);
app.use("/api", chatroute);

app.get('/{*splat}', (req, res) => {
    res.sendFile(
        path.join(__dirname, '.../public/dist/index.html')
    );
});
backend\public
module.exports = app;