import { useEffect, useState } from "react";

const API_URL = "http://localhost:3001/api/ticker/active";
const ROTATE_INTERVAL = 5000;
const ANIMATION_DURATION = 700;

export default function RunningText() {
  const [items, setItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(1);
  const [rotating, setRotating] = useState(false);

  const load = () => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setItems(data);
          setCurrentIndex(0);
          setNextIndex(data.length > 1 ? 1 : 0);
        } else {
          setItems([]);
        }
      })
      .catch(() => console.error("Gagal mengambil ticker"));
  };

  useEffect(() => {
    load();
    const reload = () => load();
    window.addEventListener("reload-runningtext", reload);
    return () => window.removeEventListener("reload-runningtext", reload);
  }, []);

  useEffect(() => {
    if (items.length <= 1) return;

    const interval = setInterval(() => {
      setRotating(true);

      setTimeout(() => {
        setCurrentIndex(nextIndex);
        setNextIndex((nextIndex + 1) % items.length);
        setRotating(false);
      }, ANIMATION_DURATION);
    }, ROTATE_INTERVAL);

    return () => clearInterval(interval);
  }, [items, nextIndex]);

  if (!items.length) return null;

  return (
    <div
      className="w-full h-full overflow-hidden"
      style={{ perspective: "clamp(600px, 6vw, 1200px)" }}
    >
      <div
        className="relative w-full h-full"
        style={{
          transformStyle: "preserve-3d",
          transform: rotating ? "rotateX(-90deg)" : "rotateX(0deg)",
          transition: rotating
            ? `transform ${ANIMATION_DURATION}ms cubic-bezier(0.4, 0.0, 0.2, 1)`
            : "none",
          boxShadow: rotating
            ? "0 20px 40px rgba(0,0,0,0.35)"
            : "0 10px 20px rgba(0,0,0,0.25)",
        }}
      >
        {/* FRONT */}
        <div
          className="absolute inset-0 flex items-center justify-center text-white"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateX(0deg) translateZ(clamp(18px, 2vh, 30px))",
            backgroundColor: "#1e3a8a",
            backgroundImage:
              "linear-gradient(to bottom, rgba(0,0,0,0.15), rgba(0,0,0,0.35))",
          }}
        >
          <p
            className="
              text-center font-semibold leading-tight
              px-6 sm:px-10
              text-[clamp(20px,3vh,44px)]
            "
          >
            {items[currentIndex].text}
          </p>
        </div>

        {/* TOP */}
        <div
          className="absolute inset-0 flex items-center justify-center text-white"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateX(90deg) translateZ(clamp(18px, 2vh, 30px))",
            backgroundColor: "#1e3a8a",
            backgroundImage:
              "linear-gradient(to top, rgba(0,0,0,0.25), rgba(0,0,0,0.55))",
          }}
        >
          <p
            className="
              text-center font-semibold leading-tight
              px-6 sm:px-10
              text-[clamp(20px,3vh,44px)]
            "
          >
            {items[nextIndex].text}
          </p>
        </div>
      </div>
    </div>
  );
}
