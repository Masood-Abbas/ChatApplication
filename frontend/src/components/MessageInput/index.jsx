export default function MessageInput({ text,  sendMessage,handleChangeText }) {
  return (
    <div className="p-3 bg-[#F0F2F5] flex gap-2">
      <input
        value={text}
        onChange={handleChangeText}
        placeholder="Type a message"
        className="flex-1 px-4 py-2 rounded-full border"
      />
      <button onClick={sendMessage} className="bg-[#25D366] text-white px-5 rounded-full">Send</button>
    </div>
  );
}

