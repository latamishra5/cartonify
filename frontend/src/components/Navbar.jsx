import { Bell, ChevronDown, Coins } from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="flex items-center justify-end gap-4 border-b border-[#ebe6f6] bg-white px-4 py-4 sm:px-6 lg:px-8">
      <div className="hidden items-center gap-2 rounded-xl border border-[#e6e1ef] bg-white px-4 py-2 text-sm font-bold shadow-sm sm:flex">
        <Coins className="h-5 w-5 text-[#e0a900]" />
        {user?.credits ?? 120} Credits
      </div>
      <button className="rounded-xl border border-[#e6e1ef] bg-white p-2.5 shadow-sm">
        <Bell className="h-5 w-5 text-[#24133f]" />
      </button>
      <div className="flex items-center gap-3 rounded-xl px-2 py-1">
        <div className="h-10 w-10 overflow-hidden rounded-full bg-gradient-to-br from-[#ffe3a3] to-[#7b4dff] p-0.5">
          <div className="grid h-full w-full place-items-center rounded-full bg-white text-sm font-black text-[#6f42e8]">
            {(user?.name || "P").slice(0, 1).toUpperCase()}
          </div>
        </div>
        <span className="hidden text-sm font-semibold sm:block">Hello, {user?.name || "Priya"}</span>
        <ChevronDown className="h-4 w-4 text-toon-muted" />
      </div>
    </header>
  );
}
