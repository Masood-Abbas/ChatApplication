import { useEffect, useRef, useState } from "react";
import { ConnectWB } from "./config/WebSocket";

export default function App() {
  const socket = useRef(null);
  const typingTimer = useRef(null);

  const [userName, setUserName] = useState("");
  const [inputName, setInputName] = useState("");
  const [showNamePopup, setShowNamePopup] = useState(true);

  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typers, setTypers] = useState([]);
  const [activeChat, setActiveChat] = useState(""); // "" = group

  const [messages, setMessages] = useState([
    {
      id: 1,
      type: "system",
      text: "Welcome to the group 👋",
      ts: Date.now(),
    },
  ]);

  const [text, setText] = useState("");

  // 🔌 SOCKET
  useEffect(() => {
    socket.current = ConnectWB();

    socket.current.on("usersList", (users) => {
      setOnlineUsers(users);
    });

    socket.current.on("roomNotice", (name) => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: "system",
          text: `${name} joined the group`,
          ts: Date.now(),
        },
      ]);
    });

    socket.current.on("chatMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.current.on("privateMessage", ({ from, message }) => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: "private",
          sender: from,
          text: message,
          ts: Date.now(),
        },
      ]);
    });

    socket.current.on("typing", (name) => {
      if (name !== userName) {
        setTypers((prev) =>
          prev.includes(name) ? prev : [...prev, name]
        );
      }
    });

    socket.current.on("stopTyping", (name) => {
      setTypers((prev) => prev.filter((u) => u !== name));
    });

    return () => socket.current.disconnect();
  }, []);

  useEffect(() => {
    if (!userName || !text.trim()) return;

    socket.current.emit("typing", userName);
    clearTimeout(typingTimer.current);

    typingTimer.current = setTimeout(() => {
      socket.current.emit("stopTyping", userName);
    }, 1000);
  }, [text, userName]);

  function handleNameSubmit(e) {
    e.preventDefault();
    if (!inputName.trim()) return;

    setUserName(inputName);
    socket.current.emit("registerUser", inputName);
    setShowNamePopup(false);

    // Show system message for 
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        type: "system",
        text: `${inputName} joined the group`,
        ts: Date.now(),
      },
    ]);
  }

  function sendMessage() {
    if (!text.trim()) return;

    const msg = {
      id: Date.now(),
      type: activeChat ? "private" : "chat",
      sender: userName,
      text,
      ts: Date.now(),
    };

    if (activeChat) {
      socket.current.emit("privateMessage", {
        from: userName,
        to: activeChat,
        message: text,
      });
    } else {
      socket.current.emit("chatMessage", msg);
    }

    setMessages((prev) => [...prev, msg]);
    setText("");
  }

  // Filter messages per chat 
  const visibleMessages = messages.filter((m) => {
    if (m.type === "system") return true;
    if (!activeChat) return m.type === "chat";
    return (
      m.type === "private" &&
      (m.sender === activeChat || m.sender === userName)
    );
  });

  return (
    <div className="min-h-screen bg-[#ECE5DD] flex items-center justify-center">
      {/* NAME POPUP */}
      {showNamePopup && (
         <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <h1 className="text-xl font-semibold">Welcome </h1>
        <p className="text-sm text-gray-500 mt-1">Enter your name to join</p>

        <form  onSubmit={handleNameSubmit} className="mt-4 space-y-3" >
         <input
              autoFocus
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              className="border px-3 py-2 rounded w-full"
            />
            <button className="mt-3 w-full bg-[#25D366] text-white py-2 rounded">
              Continue
            </button>
        </form>
      </div>
    </div>
      )}

      <div className="w-full max-w-5xl h-[90vh] bg-white shadow-lg flex">
        {/* SIDEBAR */}
        <div className="w-72 border-r bg-[#F0F2F5] flex flex-col">
          <div className="p-4 bg-[#075E54] text-white font-semibold">
            Chats
          </div>

          <div className="flex-1 overflow-y-auto">
            {/* GROUP */}
            <div
              onClick={() => setActiveChat("")}
              className={`px-4 py-3 cursor-pointer border-b ${
                activeChat === "" ? "bg-gray-200" : "hover:bg-gray-100"
              }`}
            >
              Group Chat
            </div>

            {onlineUsers
              .filter((u) => u !== userName) 
              .map((u) => (
                <div
                  key={u}
                  onClick={() => setActiveChat(u)}
                  className={`px-4 py-3 cursor-pointer border-b ${
                    activeChat === u ? "bg-gray-200" : "hover:bg-gray-100"
                  }`}
                >
                  {u}
                </div>
              ))}
          </div>
        </div>

        {/* CHAT AREA */}
        <div className="flex-1 flex flex-col">
          {/* HEADER */}
          <div className="px-5 py-3 bg-[#075E54] text-white flex justify-between items-center">
            <div className="font-semibold">{activeChat || "Group Chat"}</div>
            {userName && (
              <div className="text-sm opacity-80">You: {userName}</div>
            )}
          </div>

          {typers.length > 0 && (
            <div className="px-5 py-1 text-xs text-white opacity-80 bg-[#128C7E]">
              {typers.join(", ")} typing...
            </div>
          )}

          {/* MESSAGES */}
          <div className="flex-1 p-4 overflow-y-auto space-y-2 bg-[url('https://www.transparenttextures.com/patterns/white-wall.png')]">
            {visibleMessages.map((m) => {
              if (m.type === "system") {
                return (
                  <div
                    key={m.id}
                    className="text-center text-xs text-gray-500"
                  >
                    {m.text}
                  </div>
                );
              }

              const mine = m.sender === userName;

              return (
                <div
                  key={m.id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`px-4 py-2 rounded-lg max-w-[70%] text-sm ${
                      mine ? "bg-[#DCF8C6]" : "bg-white"
                    }`}
                  >
                    {!mine && (
                      <div className="text-[11px] font-semibold text-green-700">
                        {m.sender}
                        {m.type === "private" && " (private)"}
                      </div>
                    )}
                    {m.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* INPUT */}
          <div className="p-3 bg-[#F0F2F5] flex gap-2">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a message"
              className="flex-1 px-4 py-2 rounded-full border"
            />
            <button
              onClick={sendMessage}
              className="bg-[#25D366] text-white px-5 rounded-full"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}