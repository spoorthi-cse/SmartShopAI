
import React, { useState, useRef, useEffect } from "react";
import API from "../api";
import "./FloatingAIChat.css";

function formatMessage(text) {
    if (!text) return null;

    const lines = text.split("\n");

    const renderInline = (line, lineIndex) => {
        const parts = line.split(/(\*\*.*?\*\*)/g);

        return parts.map((part, index) => {
            if (part.startsWith("**") && part.endsWith("**")) {
                return (
                    <strong key={`${lineIndex}-${index}`}>
                        {part.slice(2, -2)}
                    </strong>
                );
            }

            return part;
        });
    };

    return (
        <div className="ai-formatted-message">
            {lines.map((line, index) => {
                const trimmed = line.trim();

                if (!trimmed) {
                    return <div className="ai-message-space" key={index} />;
                }

                const numbered = trimmed.match(/^\**(\d+)\.\**\s+(.*)$/);

                if (numbered) {
                    return (
                        <div className="ai-numbered-item" key={index}>
                            <span className="ai-list-number">
                                {numbered[1]}.
                            </span>
                            <span>{renderInline(numbered[2], index)}</span>
                        </div>
                    );
                }

                const bullet = trimmed.match(/^[•*-]\s+(.*)$/);

                if (bullet) {
                    return (
                        <div className="ai-bullet-item" key={index}>
                            <span className="ai-bullet-dot">•</span>
                            <span>{renderInline(bullet[1], index)}</span>
                        </div>
                    );
                }

                return (
                    <p className="ai-message-paragraph" key={index}>
                        {renderInline(trimmed, index)}
                    </p>
                );
            })}
        </div>
    );
}

function FloatingAIChat() {
    const [isOpen, setIsOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const messagesEndRef = useRef(null);

    const welcomeMessage = {
        role: "assistant",
        text: "Hi! 👋 Welcome to SmartShopAI!\n\nI'm your AI shopping assistant. I can help you find products, compare prices and discover the best deals. What are you looking for today?"
    };

    const [messages, setMessages] = useState([welcomeMessage]);

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({
                behavior: "smooth"
            });
        }
    }, [messages, loading, isOpen]);

    const sendMessage = async (e, customMessage = null) => {
        if (e) e.preventDefault();

        const userMessage = (customMessage || message).trim();

        if (!userMessage || loading) return;

        setMessages(prev => [
            ...prev,
            {
                role: "user",
                text: userMessage
            }
        ]);

        setMessage("");
        setLoading(true);

        try {
            const response = await API.post("/ai/chat", {
                message: userMessage
            });

            const reply = response.data?.response;

            setMessages(prev => [
                ...prev,
                {
                    role: "assistant",
                    text:
                        typeof reply === "string" && reply.trim()
                            ? reply.trim()
                            : "I couldn't generate a response. Please try again."
                }
            ]);

        } catch (error) {
            console.error("AI Chat Error:", error);

            const errorMessage =
                error.response?.data?.response ||
                error.response?.data?.message ||
                "Sorry! I'm temporarily unavailable. Please try again.";

            setMessages(prev => [
                ...prev,
                {
                    role: "assistant",
                    text: errorMessage
                }
            ]);

        } finally {
            setLoading(false);
        }
    };

    const clearChat = () => {
        if (loading) return;
        setMessages([welcomeMessage]);
    };

    const suggestions = [
        "Show me the cheapest products",
        "Show me the most expensive products",
        "Suggest products under ₹10000",
        "Compare iPhone 13 and OnePlus 11"
    ];

    return (
        <div className="floating-ai-container">

            {isOpen && (
                <div className="ai-chat-window">

                    {/* HEADER */}
                    <div className="ai-chat-header">

                        <div className="ai-header-info">
                            <div className="ai-avatar">🤖</div>

                            <div>
                                <h3>SmartShop AI</h3>
                                <span>
                                    <i className="ai-online-dot"></i>
                                    Your AI Shopping Assistant
                                </span>
                            </div>
                        </div>

                        <div className="ai-header-actions">

                            <button
                                type="button"
                                className="ai-clear-button"
                                onClick={clearChat}
                                title="Clear conversation"
                                disabled={loading}
                            >
                                ↻
                            </button>

                            <button
                                type="button"
                                className="ai-close-button"
                                onClick={() => setIsOpen(false)}
                                title="Close chat"
                            >
                                ×
                            </button>

                        </div>
                    </div>

                    {/* CHAT MESSAGES */}
                    <div className="ai-chat-messages">

                        <div className="ai-date-label">
                            YOUR SHOPPING ASSISTANT
                        </div>

                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`ai-message ${msg.role}`}
                            >

                                {msg.role === "assistant" && (
                                    <div className="ai-message-avatar">
                                        🤖
                                    </div>
                                )}

                                <div className="ai-message-text">
                                    {formatMessage(msg.text)}
                                </div>

                            </div>
                        ))}

                        {/* SUGGESTIONS */}
                        {messages.length === 1 && !loading && (
                            <div className="ai-suggestions">

                                <p>Try asking me:</p>

                                {suggestions.map((item, index) => (
                                    <button
                                        type="button"
                                        key={index}
                                        onClick={() => sendMessage(null, item)}
                                    >
                                        ✨ {item}
                                    </button>
                                ))}

                            </div>
                        )}

                        {/* AI THINKING THREE DOT ANIMATION */}
                        {loading && (
                            <div className="ai-message assistant">

                                <div className="ai-message-avatar">
                                    🤖
                                </div>

                                <div className="ai-message-text ai-thinking">
                                    <span className="typing-dot"></span>
                                    <span className="typing-dot"></span>
                                    <span className="typing-dot"></span>
                                </div>

                            </div>
                        )}

                        <div ref={messagesEndRef} />

                    </div>

                    {/* MESSAGE INPUT */}
                    <form
                        className="ai-chat-input"
                        onSubmit={sendMessage}
                    >

                        <input
                            type="text"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Ask about products, prices..."
                            disabled={loading}
                        />

                        <button
                            type="submit"
                            disabled={loading || !message.trim()}
                            title="Send message"
                        >
                            ➤
                        </button>

                    </form>

                    {/* FOOTER */}
                    <div className="ai-chat-footer">
                        Powered by SmartShopAI ✨
                    </div>

                </div>
            )}

            {/* FLOATING ROBOT BUTTON */}
            <button
                type="button"
                className={`ai-floating-button ${isOpen ? "active" : ""}`}
                onClick={() => setIsOpen(prev => !prev)}
                aria-label="Open AI shopping assistant"
                title="Chat with SmartShop AI"
            >
                {isOpen ? "×" : "🤖"}
            </button>

        </div>
    );
}

export default FloatingAIChat;
