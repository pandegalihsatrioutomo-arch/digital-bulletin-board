import { useEffect, useLayoutEffect, useRef, useState } from "react";
import logo2 from "../../assets/Logo2.png";

/* ======================
   BASE LIMIT
====================== */
const BASE_TITLE_CHARS = 60;
const BASE_CONTENT_CHARS = 420;
const MIN_SCALE = 0.85;

// batas aman global
const MIN_LINES = 7;
const MAX_LINES_LIMIT = 22; // ⬅️ NAIK DARI 16

/* ======================
   RESPONSIVE CHAR LIMIT
====================== */
const getCharLimit = () => {
  const w = window.innerWidth;

  if (w > 1600) {
    return {
      title: 90,
      content: 900,
    };
  }

  if (w > 1024) {
    return {
      title: 75,
      content: 600,
    };
  }

  return {
    title: BASE_TITLE_CHARS,
    content: BASE_CONTENT_CHARS,
  };
};

const truncate = (text = "", max) =>
  text.length > max ? text.slice(0, max).trim() + "…" : text;

/* ======================
   IMAGE URL NORMALIZER
====================== */
const resolveImageUrl = (url) => {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  return `http://localhost:3001${url}`;
};

export default function AnnouncementPanel() {
  const [announcements, setAnnouncements] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);
  const [scale, setScale] = useState(1);
  const [maxLines, setMaxLines] = useState(10);
  const [charLimit, setCharLimit] = useState(getCharLimit());

  const textRef = useRef(null);
  const contentRef = useRef(null);
  const prevIdsRef = useRef("");

  /* ================= HANDLE RESIZE ================= */
  useEffect(() => {
    const onResize = () => {
      setCharLimit(getCharLimit());
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* ================= FETCH ================= */
  const load = async () => {
    try {
      const res = await fetch(
        "http://localhost:3001/api/announcements/active"
      );
      const data = res.ok ? await res.json() : [];

      if (!Array.isArray(data)) return;

      const ids = data.map((d) => d.id).join(",");
      if (ids !== prevIdsRef.current) {
        prevIdsRef.current = ids;
        setAnnouncements(data);
        setCurrentIndex(0);
      }
    } catch {
      setAnnouncements([]);
    }
  };

  useEffect(() => {
    load();
    const polling = setInterval(load, 10000);

    const reload = () => load();
    window.addEventListener("reload-announcement", reload);

    return () => {
      clearInterval(polling);
      window.removeEventListener("reload-announcement", reload);
    };
  }, []);

  /* ================= ROTATION ================= */
  useEffect(() => {
    if (!announcements.length) return;

    const current = announcements[currentIndex];
    const durationSec = Number(current?.duration) || 5;

    const timer = setTimeout(() => {
      setFade(false);

      setTimeout(() => {
        setCurrentIndex((v) => (v + 1) % announcements.length);
        setFade(true);
      }, 600);
    }, durationSec * 1000);

    return () => clearTimeout(timer);
  }, [currentIndex, announcements]);

  const current = announcements[currentIndex];
  const isImage = Boolean(current?.image_url);

  /* ================= DYNAMIC MAX LINES ================= */
  useLayoutEffect(() => {
    if (!contentRef.current || isImage) return;

    const height = contentRef.current.clientHeight;

    // ⬅️ LEBIH REALISTIS UNTUK FONT BESAR
    const estimatedLines = Math.floor(height / 48);

    setMaxLines(
      Math.min(
        MAX_LINES_LIMIT,
        Math.max(MIN_LINES, estimatedLines)
      )
    );
  }, [current, isImage, charLimit]);

  /* ================= AUTO SCALE ================= */
  useLayoutEffect(() => {
    if (isImage) {
      setScale(1);
      return;
    }

    if (!textRef.current || !contentRef.current) return;

    const available = contentRef.current.clientHeight;
    const real = textRef.current.scrollHeight;
    const ratio = real > available ? available / real : 1;

    setScale(Math.max(ratio, MIN_SCALE));
  }, [current, fade, isImage, maxLines, charLimit]);

  if (!current) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-white">
        Tidak ada pengumuman
      </div>
    );
  }

  const safeTitle = truncate(current.title, charLimit.title);
  const safeContent = truncate(current.content || "", charLimit.content);
  const imageSrc = resolveImageUrl(current.image_url);

  return (
    <div className="w-full h-full bg-white relative overflow-hidden font-sans">
      {/* IMAGE MODE */}
      {isImage && (
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            fade ? "opacity-100" : "opacity-0"
          }`}
        >
          <img
            src={imageSrc}
            className="absolute inset-0 w-full h-full object-cover blur-xl scale-110"
            alt=""
          />
          <img
            src={imageSrc}
            className="relative z-10 w-full h-full object-contain"
            alt=""
          />
        </div>
      )}

      {/* TEXT MODE */}
      {!isImage && (
        <div
          className={`w-full h-full flex flex-col transition-opacity duration-700 ${
            fade ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* HEADER */}
          <div className="px-[clamp(20px,4vw,72px)] py-[clamp(14px,2.4vh,36px)]">
            <div className="relative flex items-center h-[clamp(64px,8vh,120px)]">
              <img
                src={logo2}
                alt="Logo"
                className="h-[clamp(42px,5vh,90px)] object-contain z-10"
              />

              <h1
                className="
                  absolute left-1/2 -translate-x-1/2
                  text-center font-bold
                  text-[clamp(26px,3.8vh,56px)]
                  max-w-[80%]
                  whitespace-nowrap overflow-hidden text-ellipsis
                "
              >
                {safeTitle}
              </h1>
            </div>

            <div className="mt-[clamp(12px,2vh,24px)] border-t border-gray-300" />
          </div>

          {/* CONTENT */}
          <div
            ref={contentRef}
            className="
              flex-1 overflow-hidden
              px-[clamp(20px,5vw,96px)]
              pt-[clamp(18px,3vh,48px)]
              pb-[clamp(22px,4vh,64px)]
            "
          >
            <div
              ref={textRef}
              style={{
                transform: `scale(${scale})`,
                transformOrigin: "top center",
              }}
            >
              <p
                className="
                  text-center whitespace-pre-line
                  text-[clamp(24px,3.8vh,52px)]
                  leading-[clamp(1.6,3vh,2.4)]
                "
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: maxLines,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                }}
              >
                {safeContent}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
