import { useEffect, useState } from "react";
import { Megaphone, CheckCircle, XCircle } from "lucide-react";
import { Outlet, useNavigate } from "react-router-dom";
import api from "../../lib/api"; // ✅ COOKIE-BASED AUTH

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      // ✅ Cookie akan terkirim otomatis (withCredentials)
      const res = await api.get("/announcements");

      const announcements = Array.isArray(res.data) ? res.data : [];

      const total = announcements.length;
      const active = announcements.filter(
        (a) => Number(a.is_active) === 1
      ).length;

      setStats({
        total,
        active,
        inactive: total - active,
      });
    } catch (err) {
      console.error("Gagal mengambil data dashboard:", err);

      // 🔐 Jika session habis / belum login
      if (err.response?.status === 401) {
        navigate("/login");
        return;
      }

      setStats({ total: 0, active: 0, inactive: 0 });
    }
  };

  return (
    <div className="space-y-6">
      {/* ================= STAT CARDS ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Pengumuman"
          value={stats.total}
          icon={<Megaphone size={28} />}
          color="bg-blue-600"
        />
        <StatCard
          title="Aktif"
          value={stats.active}
          icon={<CheckCircle size={28} />}
          color="bg-green-600"
        />
        <StatCard
          title="Nonaktif"
          value={stats.inactive}
          icon={<XCircle size={28} />}
          color="bg-red-600"
        />
      </div>

      {/* ================= PAGE CONTENT ================= */}
      <div className="bg-white p-6 rounded shadow">
        <Outlet />
      </div>
    </div>
  );
}

/* ================= STAT CARD ================= */
function StatCard({ title, value, icon, color }) {
  return (
    <div className={`p-6 rounded text-white shadow ${color}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm opacity-90">{title}</p>
          <h3 className="text-3xl font-bold">{value}</h3>
        </div>
        {icon}
      </div>
    </div>
  );
}
