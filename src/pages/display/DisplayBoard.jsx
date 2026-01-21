import { useEffect, useState } from "react";
import AnnouncementPanel from "./AnnouncementPanel";
import VideoPanel from "./VideoPanel";
import RunningText from "./RunningText";
import logo from "../../assets/logo.png";

const SSE_URL = "http://localhost:3001/api/stream"; // tetap

export default function DisplayDashboard() {
  const [time, setTime] = useState(new Date());

  /* ================= CLOCK ================= */
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  /* ================= DATE FORMAT (INDONESIA) ================= */
  const formatTanggalID = (date) => {
    return new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
      .format(date)
      .replace(",", "");
  };

  return (
    <div className="w-screen h-screen flex flex-col bg-gray-200 overflow-hidden">
      {/* ================= HEADER ================= */}
      <header className="shrink-0 bg-white shadow">
        <div
          className="
            flex items-center justify-between
            px-[clamp(16px,3vw,48px)]
            h-[clamp(64px,8vh,110px)]
          "
        >
          {/* LOGO */}
          <div className="flex items-center">
            <img
              src={logo}
              alt="Logo"
              className="
                object-contain
                h-[clamp(44px,6vh,96px)]
                max-w-[clamp(160px,20vw,360px)]
              "
            />
          </div>

          {/* CLOCK & DATE — CLEAN */}
          <div
            className="
              flex items-center gap-4
              whitespace-nowrap
            "
          >
            {/* DATE */}
            <span
              className="
                font-semibold
                text-[clamp(18px,3vh,34px)]
                text-gray-900
                tracking-wide
              "
            >
              {formatTanggalID(time)}
            </span>

            {/* DIVIDER */}
            <span className="h-8 w-px bg-gray-400 opacity-70" />

            {/* TIME */}
            <span
              className="
                font-bold
                text-[clamp(18px,3vh,34px)]
                text-gray-900
                tracking-widest
              "
            >
              {time.toLocaleTimeString("id-ID")}
            </span>
          </div>

        </div>
      </header>

      {/* ================= CONTENT ================= */}
      <main className="flex-1 overflow-hidden px-3 sm:px-4 lg:px-6 py-3 sm:py-4">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 lg:gap-6 w-full h-full">
          <div className="lg:col-span-2 bg-gray-300 rounded-lg shadow overflow-hidden h-full">
            <AnnouncementPanel />
          </div>
          <div className="lg:col-span-3 bg-black rounded-lg shadow overflow-hidden h-full">
            <VideoPanel />
          </div>
        </div>
      </main>

      {/* ================= FOOTER ================= */}
      <footer
        className="
          shrink-0
          h-[clamp(48px,6vh,96px)]
          bg-blue-900
          overflow-hidden
        "
      >
        <RunningText />
      </footer>
    </div>
  );
}
