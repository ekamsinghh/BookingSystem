import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

function App() {
  return (
    <div className="min-h-screen bg-pulse-950 flex items-center justify-center">
      <div className="p-10 rounded-2xl bg-pulse-800 shadow-glow text-center">
        <h1 className="text-5xl text-blue-400">
          PULSE
        </h1>

        <p className="mt-4 text-pulse-accent text-red-400">
          Tailwind CSS is working!
        </p>

        <button className="mt-6 px-6 py-3 rounded-xl bg-pulse-500 hover:bg-pulse-400 transition">
          Test Button
        </button>
      </div>
    </div>
  );
}

export default App;