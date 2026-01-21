import { useEffect, useRef, useState } from "react";
import { ConnectWB } from "../../config/WebSocket";
import NamePopup from "../NamePopup";
import Sidebar from "../Sidebar";
import ChatHeader from "../ChatHeader";
import Messages from "../Message";
import MessageInput from "../MessageInput";

export default function ChatApp() {
  const socket = useRef(null);
  const typingTimer = useRef(null);

  const [userName, setUserName] = useState("");
  const [inputName, setInputName] = useState("");
  const [showNamePopup, setShowNamePopup] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typers, setTypers] = useState([]);
  const [activeChat, setActiveChat] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, type: "system", text: "Welcome to the group 👋", ts: Date.now() },
  ]);
  const [text, setText] = useState("");
  const [unreadCounts, setUnreadCounts] = useState({}); 

  // SOCKET CONNECTION
  useEffect(() => {
    socket.current = ConnectWB();

    socket.current.on("usersList", setOnlineUsers);

    socket.current.on("roomNotice", (name) =>
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), type: "system", text: `${name} joined the group`, ts: Date.now() },
      ])
    );

    // Group messages
    socket.current.on("chatMessage", (msg) =>
      setMessages((prev) => [...prev, msg])
    );

    // Private messages
    socket.current.on("privateMessage", ({ from, message }) => {
      const newMsg = { id: Date.now(), type: "private", sender: from, text: message, ts: Date.now() };
      setMessages((prev) => [...prev, newMsg]);

      // Increment unread count if sender is not active chat
      if (from !== activeChat && from !== userName) {
        setUnreadCounts((prev) => ({
          ...prev,
          [from]: prev[from] ? prev[from] + 1 : 1,
        }));
      }
    });

    socket.current.on("typing", (name) => {
      if (name !== userName)
        setTypers((prev) => (prev.includes(name) ? prev : [...prev, name]));
    });

    socket.current.on("stopTyping", (name) =>
      setTypers((prev) => prev.filter((u) => u !== name))
    );

    return () => socket.current.disconnect();
  }, []);

  // Handle typing
  const handleChangeText = (e) => {
    setText(e.target.value);
    if (!userName || !text.trim()) return;

    socket.current.emit("typing", userName);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.current.emit("stopTyping", userName), 1000);
  };

  // Send message
  const sendMessage = () => {
    if (!text.trim()) return;

    const msg = { id: Date.now(), type: activeChat ? "private" : "chat", sender: userName, text, ts: Date.now() };

    if (activeChat) {
      socket.current.emit("privateMessage", { from: userName, to: activeChat, message: text });
    } else {
      socket.current.emit("chatMessage", msg);
    }

    setMessages((prev) => [...prev, msg]);
    setText("");

    // Reset unread for active chat
    if (activeChat) {
      setUnreadCounts((prev) => ({ ...prev, [activeChat]: 0 }));
    }
  };

  // Submit user name
  const handleSubmitName = (e) => {
    e.preventDefault();
    if (!inputName.trim()) return;

    socket.current.emit("registerUser", inputName);
    setUserName(inputName);
    setShowNamePopup(false);

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), type: "system", text: `${inputName} joined the group`, ts: Date.now() },
    ]);
  };

  // Switch active chat
  const handleSetActiveChat = (chatUser) => {
    setActiveChat(chatUser);
    setUnreadCounts((prev) => ({ ...prev, [chatUser]: 0 }));
  };

  // Filter visible messages
  const visibleMessages = messages.filter((m) => {
    if (m.type === "system") return true;
    if (!activeChat) return m.type === "chat";
    return m.type === "private" && (m.sender === activeChat || m.sender === userName);
  });

  return (
    <div className="min-h-screen bg-[#ECE5DD] flex items-center justify-center">
      {showNamePopup && (
        <NamePopup handleSubmitName={handleSubmitName} setInputName={setInputName} inputName={inputName} />
      )}
      <div className="w-full max-w-5xl h-[90vh] bg-white shadow-lg flex">
        <Sidebar
          onlineUsers={onlineUsers}
          userName={userName}
          activeChat={activeChat}
          setActiveChat={handleSetActiveChat}
          unreadCounts={unreadCounts} 
        />
        <div className="flex-1 flex flex-col">
          <ChatHeader activeChat={activeChat} userName={userName} />
          {typers.length > 0 && (
            <div className="px-5 py-1 text-xs text-white opacity-80 bg-[#128C7E]">
              {typers.join(", ")} typing...
            </div>
          )}
          <Messages messages={visibleMessages} userName={userName} />
          <MessageInput text={text} sendMessage={sendMessage} handleChangeText={handleChangeText} />
        </div>
      </div>
    </div>
  );
}
