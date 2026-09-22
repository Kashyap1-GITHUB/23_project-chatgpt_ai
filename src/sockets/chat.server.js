
const { Server } = require("socket.io");
const Cookie = require("cookie");
const usermodel = require("../models/auth.model");
const jwt = require("jsonwebtoken");
const messagemodel = require("../models/message.model");
const {
    aiganaretar,
    vectoregaretion
} = require("../services/ai.service");
const { creatememory, querymemory } = require("../services/pinecone.service");
const { nanoid } = require("nanoid");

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
            const vectors = await vectoregaretion(payload.message)


            // 1. Search old memories
            const result = await querymemory({
                queryvector: vectors,
                limit: 3,
                metadata: {
                    userId: userId.toString(),
                }
            });

            // console.log(result);


            // 2. Extract memory text
            // const memories = result.matches
            //     .map(item => item.metadata?.message)
            //     .filter(Boolean);

            // console.log("MEMORIES:", memories);


            // 3. Save user message
            const ceatuser = await messagemodel.create({
                user: userId,
                chat: payload.chat,
                content: payload.message,
                type: "user_input"
            });


            // 4. Save user memory
            await creatememory({
                vectors: vectors,
                metadata: {
                    message: payload.message,
                    userId: userId.toString(),
                    chatId: payload.chat.toString(),
                    type: "user_input"
                },
                messageId: ceatuser._id
                // messageId: nanoid()
            });


            // 5. Get chat history
            const data = (await messagemodel.find({
                chat: payload.chat
            }).sort({ createdAt: 1 }).limit(20).lean());

            const stm = data.map(item => ({
                type: item.type,
                content: [
                    {
                        type: "text",
                        text: item.content
                    }
                ]
            }));

            const ltm = result.matches.map(item => ({
                type: item.metadata.type === "model_output"
                    ? "model_output"
                    : "user_input",
                content: [
                    {
                        type: "text",
                        text: item.metadata.message
                    }
                ]
            }));



            // console.log(ltm[0].content);

            const ltm_stm = [...stm, ...ltm]

            // 6. Gemini gets BOTH history + Pinecone memory
            const airepo = await aiganaretar(ltm_stm);
            console.log("ai respones :",airepo);

            const respo_vectors = await vectoregaretion(airepo)


            // model_message stored in mongoose

            const createdModelMessage = await messagemodel.create({
                user: userId,
                chat: payload.chat,
                content: airepo,
                type: "model_output"
            })


            // Memory stored in Pinecone

            await creatememory({
                vectors: respo_vectors,
                metadata: {
                    message: airepo,
                    userId: userId.toString(),
                    chatId: payload.chat,
                    type: "model_output"
                },
                messageId: createdModelMessage._id,
            })
            socket.emit("aireponse", createdModelMessage)

        })




        socket.on("disconnect", () => {
            console.log("disconnect successfully");
        })
    });

}

module.exports = initsocketServer