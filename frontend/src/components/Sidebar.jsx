import {
  CreditCard,
  HelpCircle,
  Home,
  Image as ImageIcon,
  LogOut,
  Settings,
  Sparkles,
  User,
  WalletCards
} from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

const items = [
  { label: "Dashboard", path: "/", icon: Home },
  { label: "Cartoonify Image", path: "/cartoonify", icon: ImageIcon },
  { label: "My Creations", path: "/creations", icon: ImageIcon },
  { label: "Transactions", path: "/transactions", icon: CreditCard },
  { label: "Profile", path: "/profile", icon: User },
  { label: "Settings", path: "/settings", icon: Settings },
  { label: "Help & Support", path: "/support", icon: HelpCircle }
];

export default function Sidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <aside className="min-h-screen w-full bg-gradient-to-b from-[#21075c] via-[#14033d] to-[#09011e] p-5 text-white lg:sticky lg:top-0 lg:w-72">
      <div className="mb-8 border-b border-white/10 pb-7">
        <div className="flex items-center gap-3">
          <h1 className="text-4xl font-black tracking-tight text-[#ffdb6e]">Toonify</h1>
          <Sparkles className="h-7 w-7 text-[#ffb85c]" />
        </div>
        <p className="mt-2 text-sm text-violet-200">The Art of Cartooning Images</p>
      </div>

      <nav className="space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive ? "bg-white/14 shadow-lg shadow-black/20" : "text-violet-100 hover:bg-white/8"
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-10 rounded-xl bg-gradient-to-br from-[#fff3bf] to-[#fff9e6] p-5 text-[#26183b] shadow-xl">
        <div className="flex items-center gap-2 font-bold">
          <WalletCards className="h-5 w-5 text-[#c28b00]" />
          Go Premium
        </div>
        <p className="mt-3 text-sm text-[#5d4b2d]">Unlock unlimited downloads and premium styles.</p>
        <button className="mt-4 w-full rounded-xl bg-gradient-to-r from-[#8d5cff] to-[#6f42e8] px-4 py-3 text-sm font-bold text-white">
          Upgrade Now
        </button>
      </div>

      <button onClick={handleLogout} className="mt-8 flex w-full items-center gap-4 rounded-xl px-4 py-3 text-left text-sm text-violet-100 hover:bg-white/10">
        <LogOut className="h-5 w-5" />
        Logout
      </button>

      <p className="mt-10 text-xs text-violet-200">(c) 2025 Toonify<br />All rights reserved.</p>
    </aside>
  );
}
