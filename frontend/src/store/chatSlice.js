import { createSlice, nanoid } from '@reduxjs/toolkit';

// const initialChats = [
//     { id: 1, title: "Welcome to your AI assistant", time: "Today", messages: [] },
//     { id: 2, title: "Ideas for a weekend project", time: "Yesterday", messages: [] },
//     { id: 3, title: "Understanding React hooks", time: "Yesterday", messages: [] },
//     { id: 4, title: "Planning a healthy routine", time: "Monday", messages: [] },
// ];

// const initialState = {
//     chats: initialChats,
//     currentChat: initialChats[0],
//     messages: initialChats[0].messages,
// };

// const initialChats = [];

const initialState = {
    chats: [],
    currentChat: null,
    messages: [],
};

const chatSlice = createSlice({
    name: "chat",
    initialState,
    reducers: {
        createChat: (state, action) => {
            const { _id, title, messages = [] } = action.payload;
            const newChat = { _id, title: title || "New Chat", time: "now", messages };
            state.chats.unshift(newChat);
            state.activeChatid = _id;

            // state.chats = [chat, ...(state.chats || [])];
            state.currentChat = newChat;
            state.messages = newChat.messages;
        },
        getChats: (state, action) => {
            state.chats = (action.payload || []).map((chat) => ({
                ...chat,
                messages: chat.messages || []
            }));
            state.currentChat = state.chats[0] || null;
            state.messages = state.currentChat?.messages || [];
        },
        selectChat: (state, action) => {
            const chat = (state.chats || []).find((item) => item._id === action.payload);
            if (!chat) return;

            state.currentChat = chat;
            state.messages = chat.messages;
        },
        setMessages: (state, action) => {
            const { chatId, messages } = action.payload;
            const chat = state.chats.find((item) => item._id === chatId);
            if (!chat) return;

            chat.messages = Array.isArray(messages) ? messages : [];
            if (state.currentChat?._id === chatId) {
                state.currentChat = chat;
                state.messages = chat.messages;
            }
        },
        addMessage: {
            reducer(state, action) {
                const { chatId, message } = action.payload;
                const chat = state.chats.find(c => c._id === chatId);
                if (!chat) return;
                chat.messages ||= [];
                if (chat.messages.length === 0 && message.role === "user") {
                    chat.title = message.content.slice(0, 40) + (message.content.length > 40 ? '…' : '');
                }
                chat.messages.push(message);
                if (state.currentChat?._id === chatId) {
                    state.currentChat = chat;
                    state.messages = chat.messages;
                }
            },
            prepare(chatId, content) {
                const message = typeof content === "object"
                    ? content
                    : { id: nanoid(), role: "user", content, ts: Date.now() };

                return { payload: { chatId, message } };
            }
        },
        renameCurrentChat: (state, action) => {
            if (!state.currentChat) return;

            const chat = (state.chats || []).find((item) => item._id === state.currentChat._id);
            if (chat) {
                chat.title = action.payload;
                state.currentChat = chat;
            }   
        },
    },
});

export const {
    addMessage,
    createChat,
    renameCurrentChat,
    selectChat,
    getChats,
    setMessages
} = chatSlice.actions;
export default chatSlice.reducer;
