import { Outlet } from "react-router-dom";

import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-[#f7f5fb] lg:flex">
      <Sidebar />
      <main className="min-w-0 flex-1 rounded-none bg-[#fbfaff] lg:rounded-l-[2rem]">
        <Navbar />
        <div className="px-4 pb-8 pt-4 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
