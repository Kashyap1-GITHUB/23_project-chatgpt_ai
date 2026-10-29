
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
const chatmodel = require("../models/chat.model");

function initsocketServer(httpServer) {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.FRONTEND_URL || "http://localhost:5173",
            methods: ["GET", "POST"],
            credentials: true,
        },
    });

    io.use(async (socket, next) => {

        const cookies = Cookie.parse(
            socket.handshake.headers?.cookie || ""
        );

        console.log("Cookies:", cookies.token);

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
        // console.log(userId);

        socket.on("message_ai", async (payload) => {
            try {
                if (!payload?.chat || !payload?.message?.trim()) {
                    return socket.emit("ai_error", {
                        message: "A chat and message are required"
                    });
                }

                const [vectors, ceatuser_msg] = await Promise.all([
                // vectors create

                vectoregaretion(payload.message),

                //Save user message mongoose

                messagemodel.create({
                    user: userId,
                    chat: payload.chat,
                    content: payload.message,
                    type: "user_input"
                })
                ]);


                const [queryresult, stm] = await Promise.all([
                // Search old memories paincone
                querymemory({
                    queryvector: vectors,
                    limit: 3,
                    metadata: {
                        userId: userId.toString(),
                    }
                }),


                //Get chat history

                (messagemodel.find({
                    chat: payload.chat,
                    user: userId
                }).sort({ createdAt: 1 }).limit(20).lean()),



                ]);

            const reverseStm = stm.reverse();

            const recentConversation = reverseStm
                .map(item => {

                    const role =
                        item.type === "user_input"
                            ? "User"
                            : "Assistant";

                    return `${role}: ${item.content}`;
                })
                .join("\n");

            // console.log("recentConversation :", recentConversation);

            const oldMemories = queryresult.matches.map(item => {
                const role =
                    item.type === "model_output"
                        ? "Assistant"
                        : "User";

                return `${role}: ${item.metadata.message}`;
            })
                .join("\n");
            console.log("oldMemories :", oldMemories);



            //Save user memory paincone
            await creatememory({
                vectors: vectors,
                metadata: {
                    message: payload.message,
                    userId: userId.toString(),
                    chatId: payload.chat.toString(),
                    type: "user_input"
                },
                messageId: ceatuser_msg._id
                // messageId: nanoid()
            })

            const prompt = `
        Relevant memories from previous conversations:
        
        ${oldMemories || "No relevant memories."}
        
        
        Recent conversation from application memory:
        
        ${recentConversation}
        
        
        User's latest message:
        ${payload.message}
        
        Answer the user naturally in Hinglish.
`;

            // console.log(
            //     "PROMPT:",
            //     prompt
            // );

            const chatData = await chatmodel.findOne({
                _id: payload.chat,
                user: userId
            });
            // console.log("chatData", chatData);


            if (!chatData) {
                return socket.emit("ai_error", {
                    message: "Chat not found or unauthorized"
                });
            }
            const previousInteractionId =
                chatData?.interactionId || null;

            // 6. Gemini gets BOTH history + Pinecone memory
            const airepo = await aiganaretar(
                prompt,
                previousInteractionId
            );

            chatData.interactionId =
                airepo.interactionId;

            await chatData.save();

            // console.log(
            //     "AI RESPONSE:",
            //     airepo
            // );

                socket.emit("ai_response", airepo)


            const [respo_vectors, createdModelMessage] = await Promise.all([
                // vectors create
                vectoregaretion(airepo.text),


                // model_output stored in mongoose

                messagemodel.create({
                    user: userId,
                    chat: payload.chat,
                    content: airepo.text,
                    type: "model_output"
                })

            ])


            // console.log(createdModelMessage);
            
            // Memory stored in Pinecone

                await creatememory({
                    vectors: respo_vectors,
                    metadata: {
                        message: airepo.text,
                        userId: userId.toString(),
                        chatId: payload.chat,
                        type: "model_output"
                    },
                    messageId: createdModelMessage._id,
                })
            } catch (error) {
                console.error("AI message failed:", error);
                socket.emit("ai_error", {
                    message: "Unable to generate an AI response"
                });
            }

        })




        socket.on("disconnect", () => {
            console.log("disconnect successfully");
        })
    });

}

module.exports = initsocketServer