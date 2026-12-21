import { useState } from "react";
import { LogOut, Menu, Wand2, X } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

const NAV_ITEMS = [
  { label: "Home", path: "/" },
  { label: "Studio", path: "/cartoonify" },
  { label: "My Creations", path: "/creations" },
  { label: "Transactions", path: "/transactions" },
  { label: "Profile", path: "/profile" },
  { label: "Settings", path: "/settings" }
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#ece7f6] bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#7b4dff] to-[#170545] text-white shadow-md">
            <Wand2 className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-[#170545]">Toonify</span>
            <span className="hidden text-xs font-semibold text-toon-muted sm:block">
              The Art of Cartooning Images
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                  isActive
                    ? "bg-[#f4efff] text-[#6f42e8]"
                    : "text-toon-muted hover:bg-[#f8f5ff] hover:text-[#170545]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            to="/profile"
            className="hidden items-center gap-2.5 rounded-xl border border-[#ece7f6] bg-[#fbfaff] px-3 py-1.5 sm:flex"
          >
            <div className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[#7b4dff] to-[#170545] text-xs font-black text-white">
              {(user?.name || "U").slice(0, 1).toUpperCase()}
            </div>
            <span className="text-xs font-bold text-[#170545]">{user?.name || "Account"}</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#ece7f6] bg-white px-3 py-2 text-xs font-bold text-toon-muted transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="rounded-xl border border-[#ece7f6] p-2 text-[#170545] lg:hidden"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-[#ece7f6] bg-white px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-center text-xs font-bold ${
                    isActive ? "bg-[#f4efff] text-[#6f42e8]" : "bg-[#fbfaff] text-toon-muted"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
