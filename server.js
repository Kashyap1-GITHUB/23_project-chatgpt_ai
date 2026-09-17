const connectdb = require("./src/db/connectdb");
require('dotenv').config()
const app = require("./src/app");
const { createServer } = require("http");
const initsocketServer = require("./src/sockets/chat.server");
const httpServer = createServer(app);



initsocketServer(httpServer)
connectdb()


httpServer.listen(3000, () => {
    console.log('server runing on port 3000');
})