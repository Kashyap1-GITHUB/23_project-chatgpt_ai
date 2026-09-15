const connectdb = require("./src/db/connectdb");
const httpServer = require("./src/sockets/chat.socket");
require('dotenv').config()

connectdb()


httpServer.listen(3000,()=>{
    console.log('server runing on port 3000');
})