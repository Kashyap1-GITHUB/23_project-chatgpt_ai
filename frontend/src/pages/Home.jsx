import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ChatHeader from "../components/home/ChatHeader";
import ChatSidebar from "../components/home/ChatSidebar";
import MessageComposer from "../components/home/MessageComposer";
import MessageList from "../components/home/MessageList";
import { addMessage, createChat, selectChat } from "../store/chatSlice";

const getTime = () =>
    new Intl.DateTimeFormat("en", { hour: "2-digit", minute: "2-digit" }).format(new Date());

const Home = () => {
    const dispatch = useDispatch();
    const { chats, currentChat, messages } = useSelector((state) => state.chat);
    const [input, setInput] = useState("");
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [isNamingChat, setIsNamingChat] = useState(false);
    const [newChatTitle, setNewChatTitle] = useState("");
    const messagesEndRef = useRef(null);
    const responseTimeoutRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    useEffect(() => () => {
        if (responseTimeoutRef.current) {
            window.clearTimeout(responseTimeoutRef.current);
        }
    }, []);

    const submitMessage = (event) => {
        event.preventDefault();
        const content = input.trim();
        if (!content || isTyping || !currentChat) return;

        dispatch(addMessage({ id: Date.now(), role: "user", content, time: getTime() }));
        setInput("");
        setIsTyping(true);

        responseTimeoutRef.current = window.setTimeout(() => {
            dispatch(addMessage({
                id: Date.now(),
                role: "assistant",
                content: "Thanks for your message! I’m ready to help. Connect your AI service here to receive a personalized response.",
                time: getTime(),
            }));
            responseTimeoutRef.current = null;
            setIsTyping(false);
        }, 700);
    };

    const startNewChat = () => {
        setNewChatTitle("");
        setIsNamingChat(true);
    };

    const createNamedChat = (event) => {
        event.preventDefault();
        const title = newChatTitle.trim();
        if (!title) return;

        if (responseTimeoutRef.current) {
            window.clearTimeout(responseTimeoutRef.current);
            responseTimeoutRef.current = null;
        }

        dispatch(createChat(title));
        setIsNamingChat(false);
        setNewChatTitle("");
        setInput("");
        setIsTyping(false);
        setIsSidebarOpen(false);
    };

    const openChat = (chatId) => {
        if (responseTimeoutRef.current) {
            window.clearTimeout(responseTimeoutRef.current);
            responseTimeoutRef.current = null;
        }

        dispatch(selectChat(chatId));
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

    return (
        <main className={`chat-page ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>
            <ChatSidebar
                chats={chats}
                currentChatId={currentChat?.id}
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
                                onClick={() => {
                                    setIsNamingChat(false);
                                    setNewChatTitle("");
                                }}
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
};

export default Home;
