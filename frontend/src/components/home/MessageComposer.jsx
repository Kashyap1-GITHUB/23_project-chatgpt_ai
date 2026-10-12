import icons from "./icons";

const MessageComposer = ({ input, isTyping, onChange, onSubmit }) => {
    const handleKeyDown = (event) => {
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            onSubmit(event); 
        }
    };

    return (
        <div className="composer-wrap">
            <form className="message-composer" onSubmit={onSubmit}>
                <button className="composer-action" type="button" aria-label="Add attachment">{icons.plus}</button>
                <textarea
                    value={input}
                    onChange={onChange}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask ChatGPT"
                    aria-label="Message your AI assistant"
                    rows="1"
                />
                <div className="composer-actions">
                    <button className="composer-action think-action" type="button">{icons.sparkle}<span>Think</span></button>
                    <button className="composer-action" type="button" aria-label="Voice input">{icons.mic}</button>
                    <button className="send-button" type="submit" disabled={!input.trim() || isTyping} aria-label="Send message">{icons.send}</button>
                </div>
            </form>
            <p className="composer-hint">Press Enter to send · Shift + Enter for a new line</p>
        </div>
    );
};

export default MessageComposer;
