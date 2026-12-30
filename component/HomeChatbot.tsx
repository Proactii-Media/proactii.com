"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, MessageCircle, Minus, Send, Trash2, X } from "lucide-react";
import styles from "./HomeChatbot.module.css";

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

const welcomeMessage: ChatMessage = {
  id: 0,
  role: "assistant",
  content: "Hi! 👋 Welcome! How can I help you today?",
};

export default function HomeChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const messageListRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messageListRef.current?.scrollTo({
      top: messageListRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading, isOpen]);

  const clearConversation = () => {
    if (isLoading) return;
    setMessages([welcomeMessage]);
    setError("");
    setInput("");
  };

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const content = input.trim();
    if (!content || isLoading) return;

    const nextMessages = [
      ...messages,
      { id: Date.now(), role: "user" as const, content },
    ];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.slice(-12).map(({ role, content: text }) => ({
            role,
            content: text,
          })),
        }),
      });

      const data: unknown = await response.json();
      const reply =
        typeof data === "object" &&
        data !== null &&
        "reply" in data &&
        typeof data.reply === "string"
          ? data.reply
          : null;
      if (
        !response.ok ||
        reply === null
      ) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : "Sorry, I couldn't get a response. Please try again.";
        throw new Error(message);
      }

      setMessages((current) => [
        ...current,
        { id: Date.now() + 1, role: "assistant", content: reply },
      ]);
    } catch (sendError) {
      setError(
        sendError instanceof Error
          ? sendError.message
          : "Sorry, I couldn't send your message. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.chatbot}>
      <section
        className={`${styles.panel} ${isOpen ? styles.open : ""}`}
        aria-label="Proactii Media chat"
        aria-hidden={!isOpen}
      >
        <header className={styles.header}>
          <div className={styles.brand}>
       <span className={styles.avatar}>
  <img
    src="/assets/images/fav.png"
    alt="Proactii Assistant"
    className={styles.avatarImage}
  />
</span>
            <div>
              <h2 className={styles.title}>Proactii Assistant</h2>
              <p className={styles.status}>Ask us about our services</p>
            </div>
          </div>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={clearConversation}
              aria-label="Clear conversation"
              title="Clear conversation"
              disabled={isLoading}
            >
              <Trash2 size={17} aria-hidden="true" />
            </button>
           
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
              title="Close chat"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div
          className={styles.messages}
          ref={messageListRef}
          aria-live="polite"
          aria-label="Conversation"
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={`${styles.messageRow} ${
                message.role === "user" ? styles.userRow : ""
              }`}
            >
              {message.role === "assistant" && (
          <span className={styles.messageAvatar}>
  <img
    src="/assets/images/fav.png"
    alt=""
    className={styles.avatarImage}
  />
</span>
              )}
              <p
                className={`${styles.bubble} ${
                  message.role === "user" ? styles.userBubble : styles.assistantBubble
                }`}
              >
                {message.content}
              </p>
            </div>
          ))}
          {isLoading && (
            <div className={styles.messageRow} role="status" aria-label="Assistant is typing">
              <span className={styles.messageAvatar} aria-hidden="true">
                <Bot size={15} />
              </span>
              <div className={`${styles.bubble} ${styles.assistantBubble} ${styles.typing}`}>
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
          {error && <p className={styles.error}>{error}</p>}
        </div>

        <form className={styles.form} onSubmit={sendMessage}>
          <label className={styles.srOnly} htmlFor="home-chat-message">
            Your message
          </label>
          <input
            id="home-chat-message"
            className={styles.input}
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Type your message..."
            maxLength={1200}
            autoComplete="off"
            disabled={isLoading}
          />
          <button
            className={styles.sendButton}
            type="submit"
            aria-label="Send message"
            disabled={isLoading || !input.trim()}
          >
            <Send size={18} aria-hidden="true" />
          </button>
        </form>
        
      </section>

      <button
        type="button"
        className={styles.launcher}
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? "Close chat" : "Open chat"}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={24} aria-hidden="true" /> : <MessageCircle size={25} aria-hidden="true" />}
      </button>
    </div>
  );
}
