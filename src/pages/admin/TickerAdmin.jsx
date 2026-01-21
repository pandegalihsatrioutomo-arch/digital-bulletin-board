import { useEffect, useState } from "react";
import { Plus, Trash2, Pencil, X, Save } from "lucide-react";

const API_URL = "http://localhost:3001/api/ticker";
const MAX_CHARS = 100;

// helper ambil header auth
const authHeader = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

export default function FooterTextAdmin() {
  const [items, setItems] = useState([]);
  const [text, setText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  /* ================= FETCH ================= */
  const fetchTicker = async () => {
    try {
      const res = await fetch(API_URL, {
        headers: authHeader(),
      });

      if (res.status === 401) {
        setMessage("❌ Tidak memiliki akses (login ulang)");
        return;
      }

      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
    } catch {
      setMessage("❌ Gagal memuat ticker");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicker();
  }, []);

  /* ================= ADD ================= */
  const handleAdd = async () => {
    if (!text.trim()) return setMessage("❌ Text tidak boleh kosong");
    if (text.length > MAX_CHARS)
      return setMessage(`❌ Maksimal ${MAX_CHARS} karakter`);

    setSaving(true);
    setMessage("");

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: authHeader(),
        body: JSON.stringify({ text }),
      });

      if (res.status === 401)
        return setMessage("❌ Tidak memiliki akses");

      setText("");
      fetchTicker();
      setMessage("✅ Ticker ditambahkan");
    } catch {
      setMessage("❌ Gagal menambahkan ticker");
    } finally {
      setSaving(false);
    }
  };

  /* ================= EDIT ================= */
  const startEdit = (item) => {
    setEditingId(item.id);
    setEditText(item.text);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const saveEdit = async () => {
    if (!editText.trim())
      return setMessage("❌ Text tidak boleh kosong");
    if (editText.length > MAX_CHARS)
      return setMessage(`❌ Maksimal ${MAX_CHARS} karakter`);

    try {
      const res = await fetch(`${API_URL}/${editingId}`, {
        method: "PUT",
        headers: authHeader(),
        body: JSON.stringify({ text: editText }),
      });

      if (res.status === 401)
        return setMessage("❌ Tidak memiliki akses");

      cancelEdit();
      fetchTicker();
      setMessage("✅ Ticker berhasil diperbarui");
    } catch {
      setMessage("❌ Gagal memperbarui ticker");
    }
  };

  /* ================= ACTIONS ================= */
  const toggleActive = async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}/toggle`, {
        method: "PATCH",
        headers: authHeader(),
      });

      if (res.status === 401)
        return setMessage("❌ Tidak memiliki akses");

      fetchTicker();
    } catch {
      setMessage("❌ Gagal mengubah status");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Hapus ticker ini?")) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: authHeader(),
      });

      if (res.status === 401)
        return setMessage("❌ Tidak memiliki akses");

      fetchTicker();
    } catch {
      setMessage("❌ Gagal menghapus ticker");
    }
  };

  if (loading) return <div className="p-4">Memuat data...</div>;

  return (
    <div className="w-full max-w-5xl mx-auto px-4 md:px-6 space-y-6">
      <h1 className="text-xl md:text-2xl font-semibold">Footer Ticker</h1>

      {/* ================= ADD FORM ================= */}
      <div className="bg-white rounded-xl shadow p-4 md:p-5 space-y-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={MAX_CHARS}
          rows={3}
          placeholder="Masukkan teks ticker (maks 100 karakter)"
          className="w-full border rounded-lg p-3 text-sm md:text-base
                     focus:outline-none focus:ring resize-none"
        />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <span className="text-xs md:text-sm text-gray-500">
            {text.length} / {MAX_CHARS}
          </span>

          <button
            onClick={handleAdd}
            disabled={saving}
            className="flex items-center justify-center gap-2
                       bg-blue-600 text-white px-4 py-2 rounded-lg
                       hover:bg-blue-700 active:scale-95 transition
                       disabled:opacity-50 text-sm md:text-base"
          >
            <Plus size={16} />
            Tambah
          </button>
        </div>

        {message && <div className="text-sm">{message}</div>}
      </div>

      {/* ================= LIST ================= */}
      <div className="bg-white rounded-xl shadow divide-y">
        {items.length === 0 && (
          <div className="p-4 text-gray-500 text-center">
            Belum ada ticker
          </div>
        )}

        {items.map((item, index) => (
          <div
            key={item.id}
            className="flex flex-col md:flex-row md:items-start
                       gap-4 p-4"
          >
            <div className="w-6 text-sm text-gray-400">{index + 1}</div>

            <div className="flex-1">
              {editingId === item.id ? (
                <textarea
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  maxLength={MAX_CHARS}
                  rows={2}
                  className="w-full border rounded-lg p-2 text-sm
                             focus:outline-none focus:ring resize-none"
                />
              ) : (
                <p className="text-sm md:text-base text-gray-800 break-words">
                  {item.text}
                </p>
              )}
            </div>

            <div className="flex items-center gap-3 self-end md:self-start">
              {editingId === item.id ? (
                <>
                  <button
                    onClick={saveEdit}
                    className="text-blue-600 hover:text-blue-800"
                    title="Simpan"
                  >
                    <Save size={18} />
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="text-gray-500 hover:text-gray-700"
                    title="Batal"
                  >
                    <X size={18} />
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => startEdit(item)}
                    className="text-blue-600 hover:text-blue-800"
                    title="Edit"
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    onClick={() => toggleActive(item.id)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full
                      ${item.is_active ? "bg-green-500" : "bg-gray-300"}`}
                  >
                    <span
                      className={`inline-block h-3 w-3 rounded-full bg-white
                        ${item.is_active ? "translate-x-5" : "translate-x-1"}`}
                    />
                  </button>

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="text-red-600 hover:text-red-800"
                    title="Hapus"
                  >
                    <Trash2 size={18} />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
