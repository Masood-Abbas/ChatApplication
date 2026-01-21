export default function MessageInput({ text, setText, sendMessage, handleKeyDown,handleChangeText }) {
  
  return (
    <div className="p-3 flex gap-2">
      <textarea
        rows={1}
        value={text}
        onChange={handleChangeText}
        onKeyDown={handleKeyDown}
        className="flex-1  rounded-full px-4 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-green-400 border focus:border-none"
        placeholder="Type a message..."
      />
      <button
        onClick={sendMessage}
        className="bg-green-500 text-white px-5 py-2 rounded-full"
      >
        Send
      </button>
    </div>
  );
}
