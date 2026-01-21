export default function Messages({ messages, userName }) {
  return (
    <div className="flex-1 p-4 overflow-y-auto space-y-2 bg-[url('https://www.transparenttextures.com/patterns/white-wall.png')]">
      {messages.map((m) => {
        if (m.type === "system")
          return (
            <div key={m.id} className="text-center text-xs text-gray-500 italic">
              🔔 {m.text}
            </div>
          );

        const mine = m.sender === userName;

        return (
          <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
            <div
              className={`relative px-4 py-2 rounded-2xl max-w-[70%] text-sm shadow-sm
                ${mine ? "bg-[#DCF8C6] rounded-br-none" : "bg-white rounded-bl-none"}`}
            >
              {/* Sender name for incoming private messages */}
              {!mine && (
                <div className="text-[11px] font-semibold text-green-700 mb-1">
                  {m.sender} {m.type === "private" && "(private)"}
                </div>
              )}

              {/* Message text */}
              <div className="break-words">{m.text}</div>

              {/* Timestamp */}
              <span className=" text-[10px] text-gray-400">
                {new Date(m.ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
