import { useEffect, useRef, useState } from "react";

const API_URL = "http://localhost:3001/api/videos";

export default function VideoAdmin() {
  const [videos, setVideos] = useState([]);

  // ADD
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);

  // EDIT
  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [replaceFile, setReplaceFile] = useState(null);
  const [replacePreview, setReplacePreview] = useState(null);

  const fileInputRef = useRef(null);
  const replaceInputRef = useRef(null);

  /* ================= AUTH HEADER ================= */
  const authHeader = () => {
    const token = localStorage.getItem("token");
    return {
      Authorization: `Bearer ${token}`,
    };
  };

  /* ================= FETCH ================= */
  const fetchVideos = async () => {
    try {
      const res = await fetch(API_URL, {
        headers: authHeader(),
      });
      const data = await res.json();
      setVideos(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch videos error:", err);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  /* ================= ADD ================= */
  const handleSubmit = async e => {
    e.preventDefault();

    if (!title.trim()) return alert("Judul video wajib diisi");
    if (!file) return alert("Silakan pilih file video");

    setLoading(true);

    const fd = new FormData();
    fd.append("title", title);
    fd.append("video", file);
    fd.append("is_active", isActive ? 1 : 0);

    try {
      await fetch(`${API_URL}/upload`, {
        method: "POST",
        headers: authHeader(),
        body: fd,
      });

      setTitle("");
      setFile(null);
      setPreview(null);
      setIsActive(true);
      fetchVideos();
    } catch (err) {
      console.error("Upload error:", err);
      alert("Gagal upload video");
    } finally {
      setLoading(false);
    }
  };

  /* ================= TOGGLE ================= */
  const toggleStatus = async (id, current) => {
    try {
      await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeader(),
        },
        body: JSON.stringify({ is_active: current ? 0 : 1 }),
      });
      fetchVideos();
    } catch (err) {
      console.error("Toggle status error:", err);
    }
  };

  /* ================= DELETE ================= */
  const deleteVideo = async id => {
    if (!confirm("Yakin ingin menghapus video ini?")) return;

    await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: authHeader(),
    });

    fetchVideos();
  };

  /* ================= EDIT ================= */
  const startEdit = v => {
    setEditId(v.id);
    setEditTitle(v.title || "");
    setReplaceFile(null);
    setReplacePreview(null);
  };

  const saveEdit = async id => {
    if (!editTitle.trim()) return alert("Judul tidak boleh kosong");

    try {
      await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...authHeader(),
        },
        body: JSON.stringify({ title: editTitle }),
      });

      if (replaceFile) {
        const fd = new FormData();
        fd.append("video", replaceFile);

        await fetch(`${API_URL}/${id}/replace`, {
          method: "PUT",
          headers: authHeader(),
          body: fd,
        });
      }

      setEditId(null);
      fetchVideos();
    } catch (err) {
      console.error("Save edit error:", err);
      alert("Gagal menyimpan perubahan");
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <h1 className="text-xl sm:text-2xl font-bold">Kelola Video</h1>

      {/* ================= ADD FORM ================= */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 bg-white p-4 sm:p-6 rounded-xl shadow"
      >
        <input
          className="w-full border px-4 py-2 rounded-lg"
          placeholder="Judul Video"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />

        {/* FILE PICKER */}
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            hidden
            onChange={e => {
              const f = e.target.files[0];
              setFile(f);
              setPreview(f ? URL.createObjectURL(f) : null);
            }}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current.click()}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg
                       hover:bg-indigo-700 active:scale-95 transition"
          >
            Pilih Video
          </button>

          <span className="text-sm text-gray-600 break-all">
            {file?.name || "Belum ada file"}
          </span>
        </div>

        {preview && (
          <video
            src={preview}
            controls
            className="w-full max-h-64 rounded-lg bg-black"
          />
        )}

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

        <button
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg
                     hover:bg-blue-700 active:scale-95 transition
                     disabled:opacity-50"
        >
          {loading ? "Menyimpan..." : "Simpan"}
        </button>
      </form>

      {/* ================= LIST ================= */}
      <div className="bg-white rounded-xl shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-blue-500 text-white">
            <tr>
              <th className="p-3 text-left">Judul</th>
              <th className="p-3 text-center">Status</th>
              <th className="p-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {videos.map(v => (
              <tr key={v.id} className="border-t">
                <td className="p-3 min-w-[220px]">
                  {editId === v.id ? (
                    <input
                      className="border px-3 py-1.5 rounded w-full"
                      value={editTitle}
                      onChange={e => setEditTitle(e.target.value)}
                    />
                  ) : (
                    <span className="block truncate">
                      {v.title || "(tanpa judul)"}
                    </span>
                  )}
                </td>

                <td className="text-center">
                  <button
                    onClick={() => toggleStatus(v.id, v.is_active)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full
                      transition-colors duration-200
                      ${v.is_active ? "bg-green-500" : "bg-gray-300"}`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white
                        transition-transform duration-200
                        ${v.is_active ? "translate-x-5" : "translate-x-1"}`}
                    />
                  </button>
                </td>

                <td className="p-3">
                  <div className="flex flex-wrap justify-center gap-2">
                    {editId === v.id ? (
                      <>
                        <input
                          ref={replaceInputRef}
                          type="file"
                          accept="video/*"
                          hidden
                          onChange={e => {
                            const f = e.target.files[0];
                            setReplaceFile(f);
                            setReplacePreview(
                              f ? URL.createObjectURL(f) : null
                            );
                          }}
                        />

                        <button
                          type="button"
                          onClick={() => replaceInputRef.current.click()}
                          className="px-3 py-1.5 bg-purple-600 text-white rounded"
                        >
                          Ganti
                        </button>

                        <button
                          onClick={() => saveEdit(v.id)}
                          className="px-3 py-1.5 bg-green-600 text-white rounded"
                        >
                          Simpan
                        </button>

                        <button
                          onClick={() => setEditId(null)}
                          className="px-3 py-1.5 bg-gray-500 text-white rounded"
                        >
                          Batal
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEdit(v)}
                          className="px-3 py-1.5 bg-yellow-500 text-white rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteVideo(v.id)}
                          className="px-3 py-1.5 bg-red-600 text-white rounded"
                        >
                          Hapus
                        </button>
                      </>
                    )}
                  </div>

                  {replacePreview && editId === v.id && (
                    <video
                      src={replacePreview}
                      controls
                      className="mt-2 w-full max-h-48 rounded bg-black"
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
