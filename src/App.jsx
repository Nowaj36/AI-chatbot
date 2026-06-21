import { useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

const sendMessage = async () => {
  if (!input.trim()) return;

  const userMessage = { role: "user", text: input };
  setMessages((prev) => [...prev, userMessage]);
  setInput("");
  setLoading(true);

  // 3 বার try করবে
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const chat = model.startChat({
        history: messages.map((m) => ({
          role: m.role,
          parts: [{ text: m.text }],
        })),
      });

      const result = await chat.sendMessage(input);
      const botMessage = { role: "model", text: result.response.text() };
      setMessages((prev) => [...prev, botMessage]);
      break; // সফল হলে loop বন্ধ

    } catch (error) {
      if (error.status === 429 && attempt < 3) {
        // 3 সেকেন্ড অপেক্ষা করে আবার try
        await new Promise((res) => setTimeout(res, 3000 * attempt));
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "model", text: attempt === 3 
            ? "Rate limit! ৩০ সেকেন্ড পর আবার try করো।" 
            : "কিছু একটা সমস্যা হয়েছে, আবার try করো।" 
          },
        ]);
        break;
      }
    }
  }

  setLoading(false);
};

  const handleKeyDown = (e) => {
    if (e.key === "Enter") sendMessage();
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.header}>🤖 AI Chatbot</h2>

      <div style={styles.chatBox}>
        {messages.length === 0 && (
          <p style={styles.placeholder}>কিছু জিজ্ঞেস করো...</p>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              ...styles.message,
              alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
              backgroundColor: msg.role === "user" ? "#4f46e5" : "#1e1e2e",
              color: "#fff",
            }}
          >
            <strong>{msg.role === "user" ? "তুমি" : "AI"}:</strong> {msg.text}
          </div>
        ))}
        {loading && (
          <div style={{ ...styles.message, backgroundColor: "#1e1e2e", color: "#aaa" }}>
            AI লিখছে...
          </div>
        )}
      </div>

      <div style={styles.inputArea}>
        <input
          style={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Message লেখো..."
        />
        <button style={styles.button} onClick={sendMessage} disabled={loading}>
          Send
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: "700px",
    margin: "40px auto",
    fontFamily: "sans-serif",
    display: "flex",
    flexDirection: "column",
    height: "90vh",
    padding: "20px",
    backgroundColor: "#0f0f1a",
    borderRadius: "12px",
  },
  header: {
    color: "#fff",
    textAlign: "center",
    marginBottom: "16px",
  },
  chatBox: {
    flex: 1,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    padding: "10px",
    backgroundColor: "#13131f",
    borderRadius: "8px",
  },
  placeholder: {
    color: "#555",
    textAlign: "center",
    marginTop: "40px",
  },
  message: {
    padding: "10px 14px",
    borderRadius: "10px",
    maxWidth: "75%",
    lineHeight: "1.5",
  },
  inputArea: {
    display: "flex",
    gap: "10px",
    marginTop: "16px",
  },
  input: {
    flex: 1,
    padding: "12px",
    borderRadius: "8px",
    border: "1px solid #333",
    backgroundColor: "#1e1e2e",
    color: "#fff",
    fontSize: "15px",
  },
  button: {
    padding: "12px 20px",
    backgroundColor: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "15px",
  },
};