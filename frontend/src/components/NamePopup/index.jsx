

export default function NamePopup({ handleSubmitName,setInputName,inputName }) {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <h1 className="text-xl font-semibold">Welcome</h1>
        <p className="text-sm text-gray-500 mt-1">Enter your name to join</p>
        <form onSubmit={handleSubmitName} className="mt-4 space-y-3">
          <input
            autoFocus
            value={inputName}
            onChange={(e) => setInputName(e.target.value)}
            className="border px-3 py-2 rounded w-full"
          />
          <button className="mt-3 w-full bg-[#25D366] text-white py-2 rounded">Continue</button>
        </form>
      </div>
    </div>
  );
}
