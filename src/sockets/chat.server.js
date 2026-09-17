
const { Server } = require("socket.io");
const Cookie = require("cookie");
const usermodel = require("../models/auth.model");
const jwt = require("jsonwebtoken");
const aiganaretar = require("../services/ai.service");
const messagemodel = require("../models/message.model");

function initsocketServer(httpServer) {
    const io = new Server(httpServer, { /* options */ });

    io.use(async (socket, next) => {

        const cookies = Cookie.parse(
            socket.handshake.headers?.cookie || ""
        );

        // console.log("Cookies:", cookies.token);

        const token = cookies.token;

        if (!token) {
            return next(new Error("Authentication required"));
        }
        // console.log("Token:", token);

        const data = jwt.verify(token, process.env.JWT_SECRET)


        const user = await usermodel.findOne({
            _id: data.id
        })

        if (!user) {
            return next(new Error("User not found"));
        }
        socket.userId = user._id


        next();
    });


    io.on("connection", (socket) => {
        console.log("connected successfully")

        const userId = socket.userId
        console.log(userId);

        socket.on("message_ai", async (payload) => {

            await messagemodel.create({
                user: userId,
                chat: payload.chat,
                content: payload.message,
                type: "user_input"
            })

            const data = await messagemodel.find({
                chat: payload.chat,
            })
            const history = data.map((item) => {
                return {
                    type: item.type,
                    content: [
                        {
                            type: "text",
                            text: item.content
                        }
                    ]
                }
            });
            console.log(history);



            const airepo = await aiganaretar(payload.message, history)

            console.log(airepo);

            await messagemodel.create({
                user: userId,
                chat: payload.chat,
                content: airepo,
                type: "user_input"
            })
            socket.emit("aireponse", airepo)
        })




        socket.on("disconnect", () => {
            console.log("disconnect successfully");
        })
    });

}

module.exports = initsocketServer