import { useEffect, useRef, useState } from "react";

import NamePopup from "../NamePopup";
import ChatHeader from "../ChatHeader";
import Messages from "../Message";
import MessageInput from "../MessageInput";
import { ConnectWB } from "../../config/WebSocket";

export default function Chat() {
  const socket = useRef(null);
  const typingTimer = useRef(null);

  const [userName, setUserName] = useState("");
  const [inputName, setInputName] = useState("");
  const [showNamePopup, setShowNamePopup] = useState(true);
  const [typers, setTypers] = useState([]);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, type: "system", text: "Welcome ", ts: Date.now() },
  ]);
  // send Message
  function sendMessage() {
    if (!text.trim()) return;
    const msg = {
      id: Date.now(),
      type: "chat",
      sender: userName,
      text,
      ts: Date.now(),
    };
    socket.current.emit("chatMessage", msg);
    setMessages((p) => [...p, msg]);
    setText("");
  }
  // formate Time
  function formatTime(ts) {
    const d = new Date(ts);
    return `${d.getHours()}:${d.getMinutes()}`;
  }
  // handle Name Submit
  const handleNameSubmit = (e) => {
    e.preventDefault();
    setUserName(inputName);
    setShowNamePopup(false);
    // connect websocket io
    socket.current = ConnectWB();

    // remove first listing
    socket.current?.off("roomNotice");
    socket.current?.off("chatMessage");
    socket.current?.off("typing");
    socket.current?.off("stopTyping");

    // listing the web sockets
    socket.current.on("roomNotice", (u) =>
      setMessages((p) => [
        ...p,
        { id: Date.now(), type: "system", text: `${u} joined`, ts: Date.now() },
      ]),
    );
    // send the emit
    socket.current.emit("joinRoom", inputName);
    socket.current.on("chatMessage", (m) => setMessages((p) => [...p, m]));

    socket.current.on("typing", (u) =>
      setTypers((p) => (p.includes(u) ? p : [...p, u])),
    );

    socket.current.on("stopTyping", (u) =>
      setTypers((p) => p.filter((x) => x !== u)),
    );
  };
  // handle handle Change Text
  const handleChangeText = (e) => {
    setText(e.target.value);
    // typing logics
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
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 to-emerald-200 flex items-center justify-center p-4">
      {showNamePopup && (
        <NamePopup
          inputName={inputName}
          setInputName={setInputName}
          onSubmit={handleNameSubmit}
        />
      )}

      {!showNamePopup && (
        <div className="w-full max-w-4xl h-[90vh] bg-white rounded-xl flex flex-col">
          <ChatHeader userName={userName} typers={typers} />
          <Messages
            messages={messages}
            userName={userName}
            formatTime={formatTime}
          />
          <MessageInput
            text={text}
            handleChangeText={handleChangeText}
            sendMessage={sendMessage}
          />
        </div>
      )}
    </div>
  );
}
