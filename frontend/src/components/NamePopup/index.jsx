export default function NamePopup({ inputName, setInputName, onSubmit }) {
  const handleChange=(e)=>{
    setInputName(e.target.value)
  }
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm z-50">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <h1 className="text-xl font-semibold">Welcome </h1>
        <p className="text-sm text-gray-500 mt-1">Enter your name to join</p>

        <form onSubmit={onSubmit} className="mt-4 space-y-3">
          <input
            value={inputName}
            onChange={handleChange}
            className="w-full rounded-lg px-4 py-2  border border-green-400"
            placeholder="Your name"
          />
          <button className="w-full py-2 bg-green-500 text-white rounded-lg">
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}
