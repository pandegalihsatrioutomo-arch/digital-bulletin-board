import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import announcementRoutes from "./routes/announcements.js";
import videoRoutes from "./routes/videos.js";
import footerTextRoutes from "./routes/footerText.js";
import tickerRoutes from "./routes/ticker.js";
import streamRoutes from "./routes/stream.js";

/* =======================
   SETUP __dirname (ESM)
======================= */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

/* =======================
   MIDDLEWARE (URUTAN PENTING)
======================= */

// ✅ CORS — WAJIB sebelum routes
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:4173",
    ],
    credentials: true,
  })
);


// ✅ COOKIE PARSER
// (boleh tetap dipakai meskipun tanpa auth, tidak masalah)
app.use(cookieParser());

// ✅ BODY PARSER
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =======================
   API ROUTES
======================= */

// 📢 ANNOUNCEMENTS
app.use("/api/announcements", announcementRoutes);

// 🎥 VIDEOS
app.use("/api/videos", videoRoutes);

// 🧾 FOOTER TEXT
app.use("/api/footer-text", footerTextRoutes);

// 📰 TICKER
app.use("/api/ticker", tickerRoutes);

/* =======================
   SSE STREAM (PRIMARY + ALIAS)
======================= */
app.use("/api/stream", streamRoutes);
app.use("/api/events", streamRoutes);

/* =======================
   STATIC MEDIA SERVER
======================= */
app.use("/media", express.static(path.join(__dirname, "uploads")));

/* =======================
   SERVER
======================= */
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
  console.log(`Media server at http://localhost:${PORT}/media`);
  console.log(`SSE stream at http://localhost:${PORT}/api/stream`);
  console.log(`SSE alias  at http://localhost:${PORT}/api/events`);
});
