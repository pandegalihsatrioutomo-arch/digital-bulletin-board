import { useEffect, useRef, useState } from "react";

const API_URL = "http://localhost:3001/api/videos/active";

export default function VideoPanel() {
  const [videos, setVideos] = useState([]);
  const [index, setIndex] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(false);

  const videosRef = useRef([]);
  const videoRef = useRef(null);

  const current =
    videos.length > 0 ? videos[index % videos.length] : null;

  /* ======================
     FETCH VIDEO AKTIF
     - HANYA VIDEO LOKAL
     - TANPA RESET INDEX
  ====================== */
  const fetchVideos = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      if (!Array.isArray(data)) return;

      // 🔒 FILTER AMAN (BUANG YOUTUBE)
      const localVideos = data.filter(v => v.type === "file");

      const oldIds = videosRef.current.map(v => v.id).join(",");
      const newIds = localVideos.map(v => v.id).join(",");

      if (oldIds !== newIds) {
        videosRef.current = localVideos;
        setVideos(localVideos);
      }
    } catch (err) {
      console.error("Fetch videos error:", err);
    }
  };

  /* ======================
     INIT + REFRESH
     + SSE SIGNAL
  ====================== */
  useEffect(() => {
    fetchVideos();

    // polling lama tetap
    const interval = setInterval(fetchVideos, 60000);

    // 🔥 LISTEN SSE (TANPA SENTUH UI / VIDEO)
    const reload = () => {
      fetchVideos();
    };
    window.addEventListener("reload-video", reload);

    return () => {
      clearInterval(interval);
      window.removeEventListener("reload-video", reload);
    };
  }, []);

  /* ======================
     NEXT VIDEO
  ====================== */
  const nextVideo = () => {
    if (videosRef.current.length === 0) return;
    setIndex(i => (i + 1) % videosRef.current.length);
  };

  /* ======================
     VIDEO END HANDLER
  ====================== */
  useEffect(() => {
    if (!current) return;

    const video = videoRef.current;
    if (!video) return;

    video.onended = nextVideo;
    return () => {
      video.onended = null;
    };
  }, [current]);

  /* ======================
     ENABLE AUDIO (ENTER)
     - LOGIC TETAP ADA
     - UI DI-HIDE
  ====================== */
  useEffect(() => {
    const onKey = e => {
      if (e.key === "Enter") {
        setAudioEnabled(true);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ======================
     EMPTY STATE
  ====================== */
  if (!current) {
    return (
      <div className="w-full h-full bg-black flex items-center justify-center">
        <p className="text-white text-sm">
          Tidak ada video lokal aktif
        </p>
      </div>
    );
  }

  /* ======================
     RENDER (LOCAL VIDEO)
     - AUTOPLAY AMAN
     - OVERLAY ADA, TAPI TAK TERLIHAT
  ====================== */
  return (
    <div className="w-full h-full bg-black relative overflow-hidden">
      <video
        ref={videoRef}
        src={`http://localhost:3001${current.url}`}
        autoPlay
        muted={!audioEnabled}
        playsInline
        className="w-full h-full object-contain"
      />

      {!audioEnabled && (
        <div className="absolute inset-0 flex items-center justify-center opacity-0 pointer-events-none">
          <p className="text-white text-sm">
            Tekan ENTER untuk mengaktifkan suara
          </p>
        </div>
      )}
    </div>
  );
}
