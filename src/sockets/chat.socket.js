const { createServer } = require("http");
const { Server } = require("socket.io");
const app = require("../app");

const httpServer = createServer(app);
const io = new Server(httpServer, { /* options */ });

io.on("connection", (socket) => {
    console.log("connected successfully")
    socket.on("disconnect", () => {       
        console.log("disconnect successfully");
    })
});


module.exports = httpServer