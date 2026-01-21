import { useEffect, useState } from "react";

export default function Videos() {
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [isActive, setIsActive] = useState(true);
  const [videos, setVideos] = useState([]);

  // =========================
  // Ambil data video
  // =========================
  const fetchVideos = async () => {
    try {
      const res = await fetch("http://localhost:3001/api/videos");
      const data = await res.json();
      setVideos(data);
    } catch (err) {
      console.error("Gagal mengambil video:", err);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  // =========================
  // Upload video
  // =========================
  const handleSubmit = async e => {
    e.preventDefault();

    if (!file) {
      alert("Pilih file video terlebih dahulu");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("video", file);
    formData.append("is_active", isActive);

    try {
      await fetch("http://localhost:3001/api/videos/upload", {
        method: "POST",
        body: formData
      });

      setTitle("");
      setFile(null);
      setIsActive(true);
      fetchVideos();
    } catch (err) {
      console.error("Upload gagal:", err);
    }
  };

  // =========================
  // UI (TANPA MERUSAK LAYOUT)
  // =========================
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Kelola Video</h1>

      {/* FORM UPLOAD */}
      <div className="bg-white p-4 rounded shadow mb-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Judul Video"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full border px-3 py-2 rounded"
            required
          />

          <div className="flex items-center gap-4">
            <input
              type="file"
              accept="video/mp4"
              onChange={e => setFile(e.target.files[0])}
              className="border px-3 py-2 rounded"
              required
            />

            <select
              value={isActive ? "1" : "0"}
              onChange={e => setIsActive(e.target.value === "1")}
              className="border px-3 py-2 rounded"
            >
              <option value="1">Aktif</option>
              <option value="0">Nonaktif</option>
            </select>

            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Upload Video
            </button>
          </div>
        </form>
      </div>

      {/* TABLE VIDEO */}
      <div className="bg-white p-4 rounded shadow">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2">Judul</th>
              <th className="text-left py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {videos.length === 0 ? (
              <tr>
                <td colSpan="2" className="py-4 text-center">
                  Belum ada video
                </td>
              </tr>
            ) : (
              videos.map(video => (
                <tr key={video.id} className="border-b">
                  <td className="py-2">{video.title}</td>
                  <td className="py-2">
                    {video.is_active ? "Aktif" : "Nonaktif"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
