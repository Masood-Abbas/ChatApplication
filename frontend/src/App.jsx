import { useEffect, useRef, useState } from "react";
import { ConnectWB } from "./config/WebSocket";

export default function App() {
  const socket = useRef(null);
  const typingTimer = useRef(null);

  const [userName, setUserName] = useState("");
  const [showNamePopup, setShowNamePopup] = useState(true);
  const [inputName, setInputName] = useState("");
  const [typers, setTypers] = useState([]);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "system",
      text: "Welcome to the group 👋",
      ts: Date.now(),
    },
  ]);

  const [text, setText] = useState("");
  const [privateRecipient, setPrivateRecipient] = useState(""); // new

  // SOCKET SETUP
  useEffect(() => {
    socket.current = ConnectWB();

    // --- GROUP CHAT EVENTS ---
    socket.current.on("roomNotice", (joinedUser) => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: "system",
          text: `${joinedUser} joined the group`,
          ts: Date.now(),
        },
      ]);
    });

    socket.current.on("chatMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.current.on("typing", (typingUser) => {
      setTypers((prev) =>
        prev.includes(typingUser) ? prev : [...prev, typingUser]
      );
    });

    socket.current.on("stopTyping", (typingUser) => {
      setTypers((prev) => prev.filter((u) => u !== typingUser));
    });

    // --- PRIVATE CHAT EVENTS ---
    socket.current.on("privateMessage", ({ from, message }) => {
      const msg = {
        id: Date.now(),
        type: "private",
        sender: from,
        text: message,
        ts: Date.now(),
      };
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.current.off("roomNotice");
      socket.current.off("chatMessage");
      socket.current.off("typing");
      socket.current.off("stopTyping");
      socket.current.off("privateMessage");
      socket.current.disconnect();
    };
  }, []);

  // TYPING LOGIC
  useEffect(() => {
    if (!socket.current || !userName) return;

    if (text.trim()) {
      socket.current.emit("typing", userName);
      clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => {
        socket.current.emit("stopTyping", userName);
      }, 1000);
    } else {
      socket.current.emit("stopTyping", userName);
    }

    return () => clearTimeout(typingTimer.current);
  }, [text, userName]);

  function formatTime(ts) {
    const d = new Date(ts);
    return `${String(d.getHours()).padStart(2, "0")}:${String(
      d.getMinutes()
    ).padStart(2, "0")}`;
  }

  function handleNameSubmit(e) {
    e.preventDefault();
    const trimmed = inputName.trim();
    if (!trimmed) return;

    setUserName(trimmed);
    socket.current.emit("joinRoom", trimmed);
    socket.current.emit("registerUser", trimmed); // register for private chat
    setShowNamePopup(false);
  }

  function sendMessage() {
    const t = text.trim();
    if (!t) return;

    const msg = {
      id: Date.now(),
      type: privateRecipient ? "private" : "chat",
      sender: userName,
      text: t,
      ts: Date.now(),
      to: privateRecipient || null,
    };

    if (privateRecipient) {
      // send private message
      socket.current.emit("privateMessage", {
        from: userName,
        to: privateRecipient,
        message: t,
      });
    } else {
      // send group message
      socket.current.emit("chatMessage", msg);
    }

    setMessages((prev) => [...prev, msg]);
    setText("");
    setPrivateRecipient(""); // clear after sending
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center p-4">
      {showNamePopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <h1 className="text-xl font-semibold text-gray-800">Welcome 👋</h1>
            <p className="text-sm text-gray-500 mt-1">
              Enter your name to join
            </p>
            <form onSubmit={handleNameSubmit} className="mt-4 space-y-3">
              <input
                autoFocus
                value={inputName}
                onChange={(e) => setInputName(e.target.value)}
                className="w-full rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-green-400"
                placeholder="Your name"
              />
              <button className="w-full py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium">
                Continue
              </button>
            </form>
          </div>
        </div>
      )}

      {!showNamePopup && (
        <div className="w-full max-w-4xl h-[90vh] bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 bg-[#075E54] text-white">
            <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center font-semibold">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold">Realtime Chat</div>
              {typers.length > 0 && (
                <div className="text-xs opacity-80">
                  {typers.join(", ")} {typers.length === 1 ? "is" : "are"}{" "}
                  typing...
                </div>
              )}
            </div>
            <div className="text-xs opacity-80">{userName}</div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 bg-[url('https://www.transparenttextures.com/patterns/white-wall.png')] space-y-3">
            {messages.map((m) => {
              if (m.type === "system") {
                return (
                  <div key={m.id} className="text-center text-xs text-gray-500">
                    🔔 {m.text}
                  </div>
                );
              }

              const mine = m.sender === userName;
              const isPrivate = m.type === "private";

              return (
                <div
                  key={m.id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[70%] px-4 py-2 rounded-2xl shadow-sm text-sm transition-all ${
                      mine
                        ? "bg-[#DCF8C6] rounded-br-md"
                        : "bg-white rounded-bl-md"
                    }`}
                  >
                    {!mine && (
                      <div className="text-[11px] font-semibold text-green-600">
                        {m.sender} {isPrivate && "(private)"}
                      </div>
                    )}
                    <div>{m.text}</div>
                    <div className="text-[10px] text-gray-500 text-right mt-1">
                      {formatTime(m.ts)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 bg-white flex gap-2 items-center">
            <input
              value={privateRecipient}
              onChange={(e) => setPrivateRecipient(e.target.value)}
              placeholder="Recipient (leave blank for group)"
              className="w-36 rounded-full px-4 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <textarea
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="flex-1 rounded-full px-4 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <button
              onClick={sendMessage}
              className="bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded-full font-medium"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
