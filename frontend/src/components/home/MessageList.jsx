import icons from "./icons";

const MessageList = ({ messages, isTyping, messagesEndRef }) => {
    return (
        <div className="messages-area">
            <div className="message-list">
                {messages?.length === 0 && (
                    <div className="welcome-state">
                        <h1>Ready when you are.</h1>
                    </div>
                )}

                {messages?.map((message) => (
                    <article
                        className={`message-row ${message.role}`}
                        key={message.id}
                    >
                        <div className="message-avatar">
                            {message.role === "assistant" ? icons.sparkle : "JD"}
                        </div>

                        <div className="message-body">
                            <div className="message-meta">
                                <strong>
                                    {message.role === "assistant" ? "Mindspace AI" : "You"}
                                </strong>

                                <time>{message.time}</time>
                            </div>

                            <p>{message.content}</p>

                            {message.role === "user" && (
                                <div className="message-actions" aria-label="Message actions">
                                    <button
                                        type="button"
                                        aria-label="Copy message"
                                        onClick={() =>
                                            navigator.clipboard.writeText(message.content)
                                        }
                                    >
                                        {icons.copy}
                                    </button>

                                    <button type="button" aria-label="Share message">
                                        {icons.share}
                                    </button>

                                    <button type="button" aria-label="Edit message">
                                        {icons.pencil}
                                    </button>
                                </div>
                            )}
                        </div>
                    </article>
                ))}

                {isTyping && (
                    <article className="message-row assistant">
                        <div className="message-avatar">{icons.sparkle}</div>
                        <div className="message-body">
                            <div className="message-meta"><strong>Mindspace AI</strong></div>
                            <div className="typing-indicator"><span /><span /><span /></div>
                        </div>
                    </article>
                )}
                <div ref={messagesEndRef} />
            </div>
        </div>
    )
};

export default MessageList;
