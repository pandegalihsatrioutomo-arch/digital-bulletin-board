import express from "express";
import db from "../db.js";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { broadcastReload } from "./stream.js";

const router = express.Router();

/* =======================
   SETUP PATH (ESM)
======================= */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, "../uploads/announcements");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/* =======================
   MULTER CONFIG
======================= */
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `announcement-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("File harus berupa gambar"));
    }
    cb(null, true);
  },
});

/* =======================
   HELPERS
======================= */
const isValidStatus = v =>
  v === 0 || v === 1 || v === "0" || v === "1";

const parseDurationSeconds = (v, fallback = 5) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return n;
};

const TITLE_MAX = 100;
const CONTENT_MAX = 420;

/* =======================
   GET ACTIVE (DISPLAY)
======================= */
router.get("/active", async (_, res) => {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM announcements
      WHERE is_active = 1
      ORDER BY created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json([]);
  }
});

/* =======================
   GET ALL
======================= */
router.get("/", async (_, res) => {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM announcements
      ORDER BY created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json([]);
  }
});

/* =======================
   CREATE
======================= */
router.post(
  "/",
  upload.single("image"),
  async (req, res) => {
    try {
      const { title, content, is_active, duration } = req.body;

      if (!title || !title.trim()) {
        return res.status(400).json({ message: "Judul wajib diisi" });
      }

      if (title.length > TITLE_MAX) {
        return res.status(400).json({ message: "Judul terlalu panjang" });
      }

      const finalDuration = parseDurationSeconds(duration, 5);

      let newContent = null;
      let newImage = null;

      if (req.file) {
        newImage = `/media/announcements/${req.file.filename}`;
      } else {
        if (!content || !content.trim()) {
          return res
            .status(400)
            .json({ message: "Konten teks wajib diisi" });
        }

        if (content.length > CONTENT_MAX) {
          return res
            .status(400)
            .json({ message: "Konten terlalu panjang" });
        }

        newContent = content.trim();
      }

      await db.query(
        `
        INSERT INTO announcements
          (title, content, image_url, is_active, duration)
        VALUES (?, ?, ?, ?, ?)
        `,
        [
          title.trim(),
          newContent,
          newImage,
          is_active ?? 1,
          finalDuration,
        ]
      );

      broadcastReload();
      res.json({ success: true });
    } catch (err) {
      console.error("POST ANNOUNCEMENT ERROR:", err);
      res.status(500).json({ success: false });
    }
  }
);

/* =======================
   UPDATE
======================= */
router.put(
  "/:id",
  upload.single("image"),
  async (req, res) => {
    const { id } = req.params;
    const { title, content, is_active, duration } = req.body;

    try {
      const [[existing]] = await db.query(
        "SELECT * FROM announcements WHERE id = ?",
        [id]
      );

      if (!existing) {
        return res.status(404).json({ message: "Data tidak ditemukan" });
      }

      if (!title || !title.trim()) {
        return res.status(400).json({ message: "Judul wajib diisi" });
      }

      let newContent = null;
      let newImage = null;

      /* ===== IMAGE BARU ===== */
      if (req.file) {
        if (existing.image_url) {
          const oldPath = path.join(
            __dirname,
            "..",
            existing.image_url.replace("/media/", "uploads/")
          );
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }

        newImage = `/media/announcements/${req.file.filename}`;
        newContent = null;
      }
      /* ===== TEXT MODE ===== */
      else {
        if (!content || !content.trim()) {
          return res
            .status(400)
            .json({ message: "Konten teks wajib diisi" });
        }

        if (content.length > CONTENT_MAX) {
          return res
            .status(400)
            .json({ message: "Konten terlalu panjang" });
        }

        newContent = content.trim();
        newImage = null;
      }

      const finalDuration = parseDurationSeconds(
        duration,
        existing.duration
      );

      await db.query(
        `
        UPDATE announcements
        SET title = ?, content = ?, image_url = ?, is_active = ?, duration = ?
        WHERE id = ?
        `,
        [
          title.trim(),
          newContent,
          newImage,
          is_active ?? existing.is_active,
          finalDuration,
          id,
        ]
      );

      broadcastReload();
      res.json({ success: true });
    } catch (err) {
      console.error("PUT ANNOUNCEMENT ERROR:", err);
      res.status(500).json({ success: false });
    }
  }
);

/* =======================
   UPDATE STATUS
======================= */
router.patch("/:id/status", async (req, res) => {
  const { id } = req.params;
  const { is_active } = req.body;

  if (!isValidStatus(is_active)) {
    return res.status(400).json({ message: "Status tidak valid" });
  }

  try {
    await db.query(
      "UPDATE announcements SET is_active = ? WHERE id = ?",
      [is_active, id]
    );

    broadcastReload();
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

/* =======================
   DELETE
======================= */
router.delete("/:id", async (req, res) => {
  try {
    const [[row]] = await db.query(
      "SELECT image_url FROM announcements WHERE id = ?",
      [req.params.id]
    );

    if (row?.image_url) {
      const filePath = path.join(
        __dirname,
        "..",
        row.image_url.replace("/media/", "uploads/")
      );
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await db.query(
      "DELETE FROM announcements WHERE id = ?",
      [req.params.id]
    );

    broadcastReload();
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

export default router;
