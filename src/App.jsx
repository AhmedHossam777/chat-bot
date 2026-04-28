import { useState, useRef, useEffect } from "react";
import OpenAI from "openai";
import "./App.css";

const openai = new OpenAI({
  baseURL: `${window.location.origin}/openai/v1`,
  apiKey: "unused",
  dangerouslyAllowBrowser: true,
});

export default function App() {
  const [messages, setMessages] = useState([
    { role: "system", content: "You are a helpful assistant." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  async function sendMessage(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const next = [...messages, { role: "user", content: text }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: next,
      });
      const reply = res.choices[0].message;
      setMessages([...next, reply]);
    } catch (err) {
      setMessages([
        ...next,
        { role: "assistant", content: `Error: ${err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const visible = messages.filter((m) => m.role !== "system");

  return (
    <div className="app">
      <header>Chat Bot</header>
      <div className="messages" ref={scrollRef}>
        {visible.length === 0 && (
          <div className="empty">Send a message to get started.</div>
        )}
        {visible.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            <div className="bubble">{m.content}</div>
          </div>
        ))}
        {loading && (
          <div className="msg assistant">
            <div className="bubble typing">…</div>
          </div>
        )}
      </div>
      <form className="composer" onSubmit={sendMessage}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message…"
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
