import icons from "./icons";

const ChatHeader = ({ onOpenSidebar }) => (
    <header className="chat-header">
        <button className="icon-button menu-button" type="button" onClick={onOpenSidebar} aria-label="Open chat history">
            {icons.menu}
        </button>
        <div className="mode-switch" role="tablist" aria-label="Mode">
            <button className="active" type="button">Chat</button>
            <button type="button">{icons.sparkle} Work</button>
        </div>
        <div className="online-status" aria-label="Account status"><span /></div>
    </header>
);

export default ChatHeader;
