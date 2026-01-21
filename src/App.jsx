import { Routes, Route, Navigate } from "react-router-dom";

/* ================= ADMIN LAYOUT ================= */
import AdminLayout from "./pages/admin/AdminLayout";

/* ================= ADMIN PAGES ================= */
import Dashboard from "./pages/admin/Dashboard";
import Announcements from "./pages/admin/Announcements";
import VideoAdmin from "./pages/admin/VideoAdmin";
import TickerAdmin from "./pages/admin/TickerAdmin";

/* ================= DISPLAY (PUBLIC / TV) ================= */
import DisplayBoard from "./pages/display/DisplayBoard";

export default function App() {
  return (
    // 🌍 GLOBAL WRAPPER — PENTING UNTUK RESPONSIVE
    <div className="w-screen h-screen overflow-hidden bg-black">
      <Routes>
        {/* ================= ROOT ================= */}
        <Route path="/" element={<Navigate to="/admin" replace />} />

        {/* ================= DISPLAY BOARD (PUBLIC / TV) ================= */}
        <Route path="/display" element={<DisplayBoard />} />

        {/* ================= ADMIN (AUTH DISABLED) ================= */}
        <Route path="/admin" element={<AdminLayout />}>
          {/* DASHBOARD */}
          <Route index element={<Dashboard />} />

          {/* PENGUMUMAN */}
          <Route path="announcements" element={<Announcements />} />

          {/* VIDEO */}
          <Route path="videos" element={<VideoAdmin />} />

          {/* FOOTER / TICKER */}
          <Route path="ticker" element={<TickerAdmin />} />
        </Route>

        {/* ================= FALLBACK ================= */}
        <Route
          path="*"
          element={
            <div className="w-full h-full flex items-center justify-center bg-black">
              <h1 className="text-white text-3xl">
                404 - Page Not Found
              </h1>
            </div>
          }
        />
      </Routes>
    </div>
  );
}
