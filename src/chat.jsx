import { useState, useRef, useEffect } from "react";
import "./App.css";

export default function Chat() {

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);

  const chatEndRef = useRef(null);

  /* =========================
      AUTO SCROLL
  ==========================*/
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);


  /* =========================
      SEND MESSAGE
  ==========================*/
  const sendMessage = async () => {

    if (!message.trim()) return;

    const userMsg = message;

    // add user message
    setMessages(prev => [
      ...prev,
      { role: "user", text: userMsg }
    ]);

    // store history
    setHistory(prev => [...prev, userMsg]);

    setMessage("");

    try {
      const res = await fetch("http://127.0.0.1:5000/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message: userMsg })
      });

      const data = await res.json();

      setMessages(prev => [
        ...prev,
        {
          role: "bot",
          text: data.reply || "No response"
        }
      ]);

    } catch (error) {

      setMessages(prev => [
        ...prev,
        {
          role: "bot",
          text: "⚠ Backend not running"
        }
      ]);
    }
  };


  /* =========================
      ENTER KEY SEND
  ==========================*/
  const handleKeyDown = (e) => {
    if (e.key === "Enter") sendMessage();
  };


  /* =========================
      NEW CHAT
  ==========================*/
  const newChat = () => {
    setMessages([]);
  };


  return (
    <div className="main-container">

      {/* ========= SIDEBAR ========= */}
      <div className="sidebar">
        <h2>Chats</h2>

        <button className="new-chat" onClick={newChat}>
          + New Chat
        </button>

        <div className="history">
          {history.map((item, i) => (
            <div key={i} className="history-item">
              {item}
            </div>
          ))}
        </div>
      </div>


      {/* ========= CHAT AREA ========= */}
      <div className="chat-wrapper">

        <h1 className="title">Gemini AI Assistant</h1>

        <div className="chat-box">

          {messages.map((msg, index) => (
            <div
              key={index}
              className={
                msg.role === "user"
                  ? "message user"
                  : "message bot"
              }
            >
              {msg.text}
            </div>
          ))}

          <div ref={chatEndRef}></div>
        </div>


        {/* ========= INPUT AREA ========= */}
        <div className="input-area">
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type message..."
          />

          <button onClick={sendMessage}>
            Send
          </button>
        </div>

      </div>
    </div>
  );
}