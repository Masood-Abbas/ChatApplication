export default function Sidebar({ onlineUsers, userName, activeChat, setActiveChat, unreadCounts }) {
  return (
    <div className="w-72 border-r bg-[#F0F2F5] flex flex-col">
      <div className="p-4 bg-[#075E54] text-white font-semibold">Chats</div>
      <div className="flex-1 overflow-y-auto">
        {/* Group Chat */}
        <div
          onClick={() => setActiveChat("")}
          className={`px-4 py-3 cursor-pointer border-b ${activeChat === "" ? "bg-gray-200" : "hover:bg-gray-100"}`}
        >
          Group Chat
        </div>

        {/* Online Users */}
        {onlineUsers
          .filter((u) => u !== userName)
          .map((u) => {
            const count = unreadCounts[u] || 0;
            return (
              <div
                key={u}
                onClick={() => setActiveChat(u)}
                className={`relative px-4 py-3 cursor-pointer border-b flex justify-between items-center ${
                  activeChat === u ? "bg-gray-200" : "hover:bg-gray-100"
                }`}
              >
                <span>{u}</span>
                {count > 0 && (
                  <span className="bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                    {count}
                  </span>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}
