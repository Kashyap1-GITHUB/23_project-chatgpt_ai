import { createSlice } from "@reduxjs/toolkit";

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

const initialChats = [];

const initialState = {
    chats: initialChats,
    currentChat: initialChats[0],
    messages:null,
};

const chatSlice = createSlice({
    name: "chat",
    initialState,
    reducers: {
        createChat: (state, action) => {
            const chat = {
                id: Date.now(),
                title: action.payload,
                time: "Now",
                messages: [],
            };

            state.chats.unshift(chat);
            state.currentChat = chat;
            state.messages = [];
        },
        selectChat: (state, action) => {
            const chat = state.chats.find((item) => item.id === action.payload);
            if (!chat) return;

            state.currentChat = chat;
            state.messages = chat.messages;
        },
        addMessage: (state, action) => {
            const message = action.payload;

            if (state.currentChat) {
                const chat = state.chats.find((item) => item.id === state.currentChat.id);
                if (chat) {
                    chat.messages.push(message);
                    state.currentChat = chat;
                    state.messages = chat.messages;
                    return;
                }
            }

            state.messages.push(message);
        },
        renameCurrentChat: (state, action) => {
            if (!state.currentChat) return;

            const chat = state.chats.find((item) => item.id === state.currentChat.id);
            if (chat) {
                chat.title = action.payload;
                state.currentChat = chat;
            }
        },
    },
});

export const { addMessage, createChat, renameCurrentChat, selectChat } = chatSlice.actions;
export default chatSlice.reducer;
