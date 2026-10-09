require('dotenv').config()
const app = require("./src/app");
const initsocketServer = require("./src/sockets/chat.server");
const connectdb = require("./src/db/connectdb");
const { createServer } = require("http");
const httpServer = createServer(app);



initsocketServer(httpServer)
connectdb()


httpServer.listen(3000, () => {
    console.log('server runing on port 3000');
})