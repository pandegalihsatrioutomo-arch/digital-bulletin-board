import { useEffect, useRef, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import AnnouncementPanel from "../display/AnnouncementPanel";


const API_URL = "http://localhost:3001/api/announcements";


// ===== LIMIT CONFIG =====
const TITLE_MAX = 60;
const CONTENT_MAX = 420;

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [title, setTitle] = useState("");
  const [mode, setMode] = useState("text");

  const [textContent, setTextContent] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const [isActive, setIsActive] = useState(true);

  // ===== DURATION =====
  const [durationHour, setDurationHour] = useState(0);
  const [durationMinute, setDurationMinute] = useState(0);
  const [durationSecond, setDurationSecond] = useState(10);

  const fileInputRef = useRef(null);

  /* ================= HELPER ================= */
  const getDurationInSeconds = () =>
    durationHour * 3600 + durationMinute * 60 + durationSecond;

  /* ================= FETCH ================= */
  const fetchAnnouncements = async () => {
  try {
    const res = await fetch(API_URL);

    const data = await res.json();

    if (!Array.isArray(data)) {
      console.error("Invalid response:", data);
      setAnnouncements([]);
      return;
    }

    const sorted = [...data].sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at)
    );

    setAnnouncements(sorted);
  } catch (err) {
    console.error("FETCH FAILED:", err);
    setAnnouncements([]);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchAnnouncements();
  }, []);

  /* ================= IMAGE PREVIEW ================= */

  // jika pindah ke text, bersihkan image (INI BENAR & DIPERTAHANKAN)
  useEffect(() => {
    if (mode === "text") {
      setImage(null);
      setImagePreview(null);
    }
  }, [mode]);

  // preview file image baru
  useEffect(() => {
    if (!image) return;
    const url = URL.createObjectURL(image);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  /* ================= RESET ================= */
  const resetForm = () => {
    setShowForm(false);
    setEditId(null);
    setTitle("");
    setMode("text");
    setTextContent("");
    setImage(null);
    setImagePreview(null);
    setIsActive(true);
    setDurationHour(0);
    setDurationMinute(0);
    setDurationSecond(10);
  };

  const reloadDisplay = () =>
    window.dispatchEvent(new Event("reload-announcement"));

  /* ================= SUBMIT ================= */
  const submitAnnouncement = async e => {
    e.preventDefault();

    const duration = getDurationInSeconds();

    const fd = new FormData();
    fd.append("title", title.trim());
    fd.append("is_active", isActive ? 1 : 0);
    fd.append("duration", duration);

    // ===== INI PENTING (FIX TEXT ↔ IMAGE) =====
    fd.append("mode", mode);

    fd.append("content", mode === "text" ? textContent.trim() : "");

    if (mode === "image" && image) {
      fd.append("image", image);
    }

    try {
      let res;

      if (editId) {
        res = await fetch(`${API_URL}/${editId}`, {
          method: "PUT",
          body: fd,
        });
    } else {
        res = await fetch(API_URL, {
        method: "POST",
        body: fd,
      });
    }

      // ===== JANGAN DIAM JIKA ERROR =====
      if (!res.ok) {
        const err = await res.text();
        console.error("ANNOUNCEMENT SAVE ERROR:", err);
        return;
      }

      resetForm();
      fetchAnnouncements();
      reloadDisplay();
    } catch (err) {
      console.error("SUBMIT FAILED:", err);
    }
  };

  /* ================= EDIT ================= */
  const startEdit = a => {
    setEditId(a.id);
    setShowForm(true);

    setTitle(a.title || "");
    setIsActive(Boolean(a.is_active));

    const d = a.duration || 0;
    setDurationHour(Math.floor(d / 3600));
    setDurationMinute(Math.floor((d % 3600) / 60));
    setDurationSecond(d % 60);

    setTextContent(a.content || "");

    // JANGAN sentuh ini (AMAN)
    setImage(null);
    setImagePreview(a.image_url || null);
    setMode(a.image_url ? "image" : "text");
  };

  /* ================= STATUS ================= */
  const toggleStatus = async (id, current) => {
  await fetch(`${API_URL}/${id}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      is_active: current ? 0 : 1,
    }),
  });

  fetchAnnouncements();
  reloadDisplay();
};

  /* ================= DELETE ================= */
  const deleteAnnouncement = async id => {
    if (!confirm("Hapus pengumuman ini?")) return;
    await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });
    fetchAnnouncements();
    reloadDisplay();
  };

  if (loading) return <p className="p-6">Loading...</p>;

  /* ================= VALIDATION ================= */
  const isInvalid =
    !title.trim() ||
    (!editId &&
      (getDurationInSeconds() < 1 ||
        (mode === "text" && !textContent.trim()) ||
        (mode === "image" && !imagePreview))) ||
    (mode === "text" && textContent.length > CONTENT_MAX);

  const previewAnnouncement = [
    {
      id: "preview",
      title: title || "Judul Pengumuman",
      content: mode === "text" ? textContent : null,
      image_url: mode === "image" ? imagePreview : null,
      is_active: 1,
      duration: getDurationInSeconds(),
    },
  ];

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Manajemen Pengumuman</h1>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px]
                     bg-blue-600 text-white rounded-lg hover:bg-blue-700
                     active:scale-95 transition"
        >
          <Plus className="w-4 h-4" />
          Tambah
        </button>
      </div>

      {/* MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={e => {
              if (e.target === e.currentTarget) resetForm();
            }}
          />

          <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
            <div className="bg-white w-full max-w-lg rounded-xl shadow-lg max-h-[90vh] flex flex-col">
              <div className="flex justify-between items-center px-5 py-4 border-b">
                <h2 className="font-bold">
                  {editId ? "Edit Pengumuman" : "Tambah Pengumuman"}
                </h2>
                <button
                  type="button"
                  onClick={resetForm}
                  className="p-2 rounded-full hover:bg-gray-100 active:scale-95"
                >
                  ✕
                </button>
              </div>

              <form
                onSubmit={submitAnnouncement}
                className="space-y-4 overflow-y-auto px-5 py-4"
              >
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="Judul"
                  maxLength={TITLE_MAX}
                  className="w-full border rounded-lg px-3 py-2 min-h-[44px]"
                />

                {/* DURATION */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    ["Jam", durationHour, setDurationHour],
                    ["Menit", durationMinute, setDurationMinute],
                    ["Detik", durationSecond, setDurationSecond],
                  ].map(([label, value, setter]) => (
                    <div key={label}>
                      <input
                        type="number"
                        min={0}
                        value={value}
                        onChange={e => setter(Number(e.target.value))}
                        className="w-full border rounded-lg px-3 py-2 min-h-[44px]"
                      />
                      <p className="text-xs text-center text-gray-500 mt-1">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* MODE */}
                <div className="flex gap-6">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={mode === "text"}
                      onChange={() => setMode("text")}
                    />
                    Teks
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={mode === "image"}
                      onChange={() => setMode("image")}
                    />
                    Gambar
                  </label>
                </div>

                {mode === "text" && (
                  <textarea
                    value={textContent}
                    onChange={e => setTextContent(e.target.value)}
                    rows={4}
                    maxLength={CONTENT_MAX}
                    className="w-full border rounded-lg px-3 py-2"
                  />
                )}

                {mode === "image" && (
                  <div className="space-y-2">
                    {imagePreview && (
                      <img
                        src={imagePreview}
                        className="max-h-40 rounded border object-contain"
                      />
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      hidden
                      accept="image/*"
                      onChange={e => setImage(e.target.files[0])}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current.click()}
                      className="
                        h-9 px-3
                        rounded-md
                        border border-blue-500
                        bg-blue-50
                        text-sm font-medium text-blue-600
                        hover:bg-blue-100
                        active:scale-95
                        focus:outline-none focus:ring-2 focus:ring-blue-300
                        transition-all duration-150
                        whitespace-nowrap
                      "
                    >
                      {imagePreview ? "Ganti Gambar" : "Pilih Gambar"}
                    </button>
                  </div>
                )}

                {/* PREVIEW */}
                <div className="border-t pt-4">
                  <p className="text-sm font-semibold text-gray-600 mb-2">
                    Preview Pengumuman
                  </p>
                  <div className="bg-black p-2 rounded-lg">
                    <div
                      className="bg-white overflow-hidden rounded"
                      style={{ aspectRatio: "16 / 9" }}
                    >
                      <AnnouncementPanel previewData={previewAnnouncement} />
                    </div>
                  </div>
                </div>

                {/* ACTIVE SWITCH */}
                <div className="flex items-center gap-3">
                  <span className="text-sm">Aktif</span>
                  <button
                    type="button"
                    onClick={() => setIsActive(v => !v)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full
                      transition-colors duration-200
                      ${isActive ? "bg-green-500" : "bg-gray-300"}`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white
                        transition-transform duration-200
                        ${isActive ? "translate-x-6" : "translate-x-1"}`}
                    />
                  </button>
                </div>

                <div className="flex justify-end gap-3">
                  <button
                      type="button"
                      onClick={resetForm}
                      className="
                        px-4 py-2 min-h-[44px]
                        rounded-lg
                        border border-red-300
                        bg-red-50
                        text-sm font-medium text-red-600
                        hover:bg-red-100
                        active:scale-95
                        focus:outline-none focus:ring-2 focus:ring-red-300
                        transition-all duration-150
                      "
                    >
                      Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isInvalid}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg min-h-[44px]
                              hover:bg-blue-700 active:scale-95 transition
                              disabled:opacity-50"
                  >
                    {editId ? "Simpan Perubahan" : "Simpan"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="min-w-[640px] w-full text-sm">
          <thead className="bg-blue-500 text-white">
            <tr>
              <th className="p-4 text-left">Judul</th>
              <th className="p-4 text-left">Mode</th>
              <th className="p-4 text-center">Durasi</th>
              <th className="p-4 text-center">Status</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {announcements.map(a => (
              <tr key={a.id} className="border-t">
                <td className="p-4">{a.title}</td>
                <td className="p-4">{a.image_url ? "Gambar" : "Teks"}</td>
                <td className="p-4 text-center">{a.duration}s</td>
                <td className="p-4 text-center">
                  <button
                    onClick={() => toggleStatus(a.id, a.is_active)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full
                      transition-colors duration-200
                      ${a.is_active ? "bg-green-500" : "bg-gray-300"}`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white
                        transition-transform duration-200
                        ${a.is_active ? "translate-x-5" : "translate-x-1"}`}
                    />
                  </button>
                </td>
                <td className="text-center">
                  <div className="flex justify-center gap-2">
                    <button
                      onClick={() => startEdit(a)}
                      className="p-2 rounded-full hover:bg-blue-50 active:scale-95"
                    >
                      <Pencil className="w-4 h-4 text-blue-600" />
                    </button>
                    <button
                      onClick={() => deleteAnnouncement(a.id)}
                      className="p-2 rounded-full hover:bg-red-50 active:scale-95"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
