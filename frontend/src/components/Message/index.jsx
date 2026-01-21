export default function Messages({ messages, userName, formatTime }) {
  return (
    <div className="flex-1 overflow-y-auto p-4 bg-[url('https://www.transparenttextures.com/patterns/white-wall.png')] space-y-3">
      {messages.map((m) =>
        m.type === "system" ? (
          <div key={m.id} className="text-center text-xs text-gray-500">
            🔔 {m.text}
          </div>
        ) : (
          <div
            key={m.id}
            className={`flex ${m.sender === userName ? "justify-end" : "justify-start"}`}
          >
            <div className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm shadow
              ${m.sender === userName ? "bg-[#DCF8C6]" : "bg-white"}`}>
              
              {m.sender !== userName && (
                <div className="text-[11px] font-semibold text-green-600">
                  {m.sender}
                </div>
              )}

              <div>{m.text}</div>
              <div className="text-[10px] text-gray-500 text-right">
                {formatTime(m.ts)}
              </div>
            </div>
          </div>
        )
      )}
    </div>
  );
}
