import icons from "./icons";

const ChatSidebar = ({ chats, currentChatId, isOpen, isCollapsed, onClose, onNewChat, onSelectChat, onToggle }) => (
    <aside className={`chat-sidebar ${isOpen ? "is-open" : ""}`}>
        <div className="sidebar-header">
            <strong className="brand-name">ChatGPT</strong>
            <button className="sidebar-tool" type="button" aria-label="Search chats">{icons.search}</button>
            <button
                className="sidebar-tool"
                type="button"
                onClick={onToggle}
                aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
                {icons.menu}
            </button>
            <button className="icon-button sidebar-close" type="button" onClick={onClose} aria-label="Close chat history">×</button>
        </div>
        <button className="new-chat-button" type="button" onClick={onNewChat}>
            {icons.edit}
            New chat
        </button>
        <nav className="chat-nav" aria-label="Chat navigation">
            <button type="button">{icons.clock}<span>Scheduled</span></button>
            <button type="button">{icons.library}<span>Library</span></button>
            <button type="button">{icons.plugins}<span>Plugins</span></button>
            <button className="explore-nav-item" type="button">{icons.more}<span>Explore</span></button>
        </nav>
        <button className="sidebar-section-title" type="button">
            <span>Projects</span>
            <span>›</span>
        </button>
        <div className="chat-history">
            <div className="history-heading">
                <p className="history-label">Recents</p>
                <button type="button" aria-label="More recent chats">{icons.more}</button>
            </div>
            {chats ? chats.map((chat) => (
                <button
                    className={`history-item ${chat.id === currentChatId ? "active" : ""}`}
                    type="button"
                    key={chat.id}
                    onClick={() => onSelectChat(chat.id)}
                >
                    <span className="history-icon">{icons.chat}</span>
                    <span className="history-copy">
                        <strong>{chat.title}</strong>
                        <small>{chat.time}</small>
                    </span>
                </button>
            )) : ""}
        </div>
        <div className="sidebar-footer">
            <div className="avatar">JD</div>
            <div>
                <strong>Jordan Davis</strong>
                <small>Go</small>
            </div>
            <button className="more-button" type="button" aria-label="More account options">•••</button>
        </div>
    </aside>
);

export default ChatSidebar;
