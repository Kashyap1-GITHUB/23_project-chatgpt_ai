import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import ChatHeader from "../components/home/ChatHeader";
import ChatSidebar from "../components/home/ChatSidebar";
import MessageComposer from "../components/home/MessageComposer";
import MessageList from "../components/home/MessageList";
import { addMessage, createChat, getChats, selectChat, setMessages } from "../store/chatSlice";
import api from "../api/Axios";
import { nanoid } from "nanoid";
import socket from "../socket/socket";
// import { nanoid } from "nanoid";


const getTime = (date = new Date()) =>
    new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(date);

const Home = () => {
    const dispatch = useDispatch();
    const { chats, currentChat, messages, } = useSelector((state) => state.chat);
    const [input, setInput] = useState("");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [isNamingChat, setIsNamingChat] = useState(false);
    const [newChatTitle, setNewChatTitle] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const messagesEndRef = useRef(null);
    const pendingChatIdRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);


    useEffect(() => {
        const loadChats = async () => {
            try {
                const response = await api.get("getChats");
                const loadedChats = Array.isArray(response.data?.chats)
                    ? [...response.data.chats].reverse()
                    : [];
                dispatch(getChats(loadedChats));
            } catch (error) {
                console.error("Failed to load chats:", error);
            }
        };


        
        loadChats();

        socket.connect();

        socket.on("connect", () => {
            console.log("Connected:", socket.id);
        });
        socket.on("disconnect", () => {
        });
        socket.on("connect_error", (error) => {
            console.error("Socket connection failed:", error.message);
            setIsTyping(false);
            pendingChatIdRef.current = null;
            setErrorMessage(error.message === "Authentication required"
                ? "Please log in before sending messages."
                : "Unable to connect to the AI service. Please try again.");
        });

        const handleAiResponse = (data) => {
            const chatId = pendingChatIdRef.current;
            if (!chatId) return;

            dispatch(addMessage(chatId, {
                id: nanoid(),
                role: "assistant",
                content: data?.text || "I couldn't generate a response.",
                time: getTime(),
            }));
            pendingChatIdRef.current = null;
            setIsTyping(false);
            setErrorMessage("");
        };
        const handleAiError = (error) => {
            console.error("AI request failed:", error.message);
            pendingChatIdRef.current = null;
            setIsTyping(false);
            setErrorMessage(error.message || "The AI could not answer right now. Please try again.");
        };

        socket.on("ai_response", handleAiResponse);
        socket.on("ai_error", handleAiError);

        return () => {
            socket.off("connect");
            socket.off("disconnect");
            socket.off("connect_error");
            socket.off("ai_response", handleAiResponse);
            socket.off("ai_error", handleAiError);
            socket.disconnect();
        };
    }, [dispatch]);

    const submitMessage = async (event) => {
        event.preventDefault();
        const content = input.trim();
        if (!content || isTyping) return;

        setErrorMessage("");
        let chatId = currentChat?._id;

        if (!chatId) {
            try {
                const response = await api.post("chat", { title: content.slice(0, 40) });
                const newChat = response.data?.createtitle;
                if (!newChat?._id) {
                    throw new Error("The new chat could not be created.");
                }
                dispatch(createChat(newChat));
                chatId = newChat._id;
            } catch (error) {
                console.error("Failed to create chat:", error);
                setErrorMessage("Start a new chat after signing in to send a message.");
                return;
            }
        }

        const message = {
            chat: chatId,
            message: content
        };

        if (!socket.connected) {
            setErrorMessage("The AI service is not connected. Please refresh and try again.");
            return;
        }

        dispatch(addMessage(chatId, {
            id: nanoid(),
            role: "user",
            content,
            time: getTime()
        }));
        setInput("");
        pendingChatIdRef.current = chatId;
        setIsTyping(true);
        socket.emit("message_ai", message);
    }

    const closeNamingChat = () => {
        setIsNamingChat(false);
        setNewChatTitle("");
    };

    const startNewChat = () => {
        setNewChatTitle("");
        setIsNamingChat(true);
    };

    const createNamedChat = async (event) => {
        event.preventDefault();
        const title = newChatTitle.trim();

        if (!title) return;

        try {
            const response = await api.post("chat", { title });
            dispatch(createChat(response.data.createtitle));
        } catch (error) {
            console.error("Failed to create chat:", error);
            return;
        }

        setIsNamingChat(false);
        setNewChatTitle("");
        setInput("");
        setIsTyping(false);
        setIsSidebarOpen(false);
    };

    const openChat = async (chatId) => {
     
        
      
        dispatch(selectChat(chatId));
          try {
          let rep = await api.get(`message/getChathistory/${chatId}`)
        //   console.log("Chat history retrieved:", rep.data.chatHistory);
            dispatch(setMessages({
                chatId,
                messages: rep.data.chatHistory.map((msg) => ({
                    id: msg._id,
                    role: msg.type === "user_input" ? "user" : "assistant",
                    content: msg.content,
                    time: msg.createdAt ? getTime(new Date(msg.createdAt)) : getTime()
                }))
            }));
        } catch (error) {
            console.error("Failed to fetch chat history:", error);
            return; 
        }
        setInput("");
        setIsTyping(false);
        setIsSidebarOpen(false);
    };

    const toggleSidebar = () => {
        if (window.matchMedia("(min-width: 768px)").matches) {
            setIsSidebarCollapsed((current) => !current);
            return;
        }

        setIsSidebarOpen((current) => !current);
    };
    // console.log(currentChat?._id);


    return (
        <main className={`chat-page ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>
            <ChatSidebar
                chats={chats}
                currentChatId={currentChat?._id}
                isOpen={isSidebarOpen}
                isCollapsed={isSidebarCollapsed}
                onClose={() => setIsSidebarOpen(false)}
                onNewChat={startNewChat}
                onSelectChat={openChat}
                onToggle={toggleSidebar}
            />
            {isSidebarOpen && (
                <button
                    className="sidebar-overlay"
                    type="button"
                    onClick={() => setIsSidebarOpen(false)}
                    aria-label="Close sidebar"
                />
            )}
            <section className="chat-content">
                <ChatHeader onOpenSidebar={toggleSidebar} />
                <nav className="auth-actions" aria-label="Account navigation">
                    <Link className="auth-button auth-button-secondary" to="/login">
                        Login
                    </Link>
                    <Link className="auth-button auth-button-primary" to="/register">
                        Register
                    </Link>
                </nav>
                {errorMessage && (
                    <div className="chat-error" role="alert">
                        {errorMessage}
                        <button type="button" onClick={() => setErrorMessage("")} aria-label="Dismiss error">×</button>
                    </div>
                )}
                <MessageList messages={messages} isTyping={isTyping} messagesEndRef={messagesEndRef} />
                <MessageComposer
                    input={input}
                    isTyping={isTyping}
                    onChange={(event) => setInput(event.target.value)}
                    onSubmit={submitMessage}
                />
            </section>
            {isNamingChat && (
                <div className="chat-dialog-backdrop" role="presentation">
                    <form className="chat-dialog" onSubmit={createNamedChat}>
                        <h2>Start a new chat</h2>
                        <label htmlFor="new-chat-title">Chat name</label>
                        <input
                            id="new-chat-title"
                            name="new-chat-title"
                            value={newChatTitle}
                            onChange={(event) => setNewChatTitle(event.target.value)}
                            placeholder="Enter a name for your chat"
                            autoComplete="off"
                            autoFocus
                        />
                        <div className="chat-dialog-actions">
                            <button
                                type="button"
                                onClick={closeNamingChat}
                            >
                                Cancel
                            </button>
                            <button type="submit" disabled={!newChatTitle.trim()}>
                                Create chat
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </main>
    );
}
export default Home;
