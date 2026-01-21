// export default function ChatHeader({ userName, typers }) {
//   return (
//     <div className="flex items-center gap-3 px-5 py-4 bg-[#075E54] rounded-t-xl text-white">
//       <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
//         {userName.charAt(0).toUpperCase()}
//       </div>

//       <div className="flex-1">
//         <div className="text-sm font-semibold">Realtime Group Chat</div>
//         {typers.length > 0 && (
//           <div className="text-xs opacity-80">
//             {typers.join(", ")} typing...
//           </div>
//         )}
//       </div>

//       <div className="text-xs">{userName}</div>
//     </div>
//   );
// }

export default function ChatHeader({ activeChat, userName }) {
  return (
    <div className="px-5 py-3 bg-[#075E54] text-white flex justify-between items-center">
      <div className="font-semibold">{activeChat || "Group Chat"}</div>
      {userName && <div className="text-sm opacity-80">You: {userName}</div>}
    </div>
  );
}

