import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Megaphone,
  Video,
  LogOut,
  Type,
  MonitorPlay,
} from "lucide-react";

export default function AdminLayout() {
  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2 rounded-md transition ${
      isActive
        ? "bg-blue-600 text-white"
        : "text-gray-300 hover:bg-gray-800 hover:text-white"
    }`;

  const openDisplay = () => {
    window.open("/display", "_blank");
  };

  return (
    <div className="h-screen flex bg-gray-100">
      {/* ================= SIDEBAR ================= */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="px-6 py-5 text-xl font-bold border-b border-gray-800">
          Digital Bulletin
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <NavLink to="/admin" end className={navClass}>
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          <NavLink to="/admin/announcements" className={navClass}>
            <Megaphone size={18} />
            Kelola Pengumuman
          </NavLink>

          <NavLink to="/admin/videos" className={navClass}>
            <Video size={18} />
            Kelola Video
          </NavLink>

          <NavLink to="/admin/ticker" className={navClass}>
            <Type size={18} />
            Footer Ticker
          </NavLink>
        </nav>

        <div className="px-4 py-4 border-t border-gray-800">
          <button
            className="flex items-center gap-3 w-full px-4 py-2 text-gray-300 hover:bg-red-600 hover:text-white rounded-md transition"
            onClick={() => alert("Logout (belum diaktifkan)")}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* ================= MAIN ================= */}
      <main className="flex-1 flex flex-col min-h-0">
        <header className="bg-white shadow px-6 py-4 flex justify-between items-center">
          <h1 className="text-xl font-semibold text-gray-800">
            Admin Dashboard
          </h1>

          {/* 🔥 TOMBOL DISPLAY */}
          <button
            onClick={openDisplay}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md transition"
          >
            <MonitorPlay size={18} />
            Tampilkan Display
          </button>
        </header>

        <section className="flex-1 p-6 overflow-y-auto min-h-0">
          <Outlet />
        </section>
      </main>
    </div>
  );
}
