import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import db from "../db.js";

const router = express.Router();

/* =======================
   SETUP __dirname (ESM)
======================= */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* =======================
   MULTER CONFIG
======================= */
const uploadDir = path.join(__dirname, "../uploads/videos");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (_req, file, cb) => {
    cb(null, `video-${Date.now()}-${file.originalname}`);
  },
});

const upload = multer({ storage });

/* =======================
   GET ACTIVE VIDEOS (PUBLIC)
======================= */
router.get("/active", async (_req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM videos
      WHERE is_active = 1
      ORDER BY id DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error("GET /videos/active error:", err);
    res.status(500).json([]);
  }
});

/* =======================
   GET ALL VIDEOS
======================= */
router.get("/", async (_req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM videos
      ORDER BY id DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error("GET /videos error:", err);
    res.status(500).json([]);
  }
});

/* =======================
   UPLOAD VIDEO
======================= */
router.post(
  "/upload",
  upload.single("video"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ success: false });
      }

      const { title, is_active } = req.body;

      const videoTitle = title?.trim() || req.file.originalname;
      const activeStatus =
        is_active === "false" || is_active === 0 ? 0 : 1;

      const url = `/media/videos/${req.file.filename}`;

      await db.query(
        `
        INSERT INTO videos (title, type, url, is_active)
        VALUES (?, 'file', ?, ?)
        `,
        [videoTitle, url, activeStatus]
      );

      res.json({ success: true });
    } catch (err) {
      console.error("POST /videos/upload error:", err);
      res.status(500).json({ success: false });
    }
  }
);

/* =======================
   UPDATE META (TITLE / ACTIVE)
======================= */
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { title, is_active } = req.body;

  try {
    const fields = [];
    const values = [];

    if (title !== undefined) {
      fields.push("title=?");
      values.push(title);
    }

    if (is_active !== undefined) {
      fields.push("is_active=?");
      values.push(is_active);
    }

    if (!fields.length) {
      return res.status(400).json({ success: false });
    }

    values.push(id);

    await db.query(
      `UPDATE videos SET ${fields.join(", ")} WHERE id=?`,
      values
    );

    res.json({ success: true });
  } catch (err) {
    console.error("PUT /videos/:id error:", err);
    res.status(500).json({ success: false });
  }
});

/* =======================
   REPLACE VIDEO FILE
   👉 FIX 404 /replace
======================= */
router.put(
  "/:id/replace",
  upload.single("video"),
  async (req, res) => {
    const { id } = req.params;

    try {
      if (!req.file) {
        return res.status(400).json({ success: false });
      }

      const [rows] = await db.query(
        "SELECT url FROM videos WHERE id=?",
        [id]
      );

      if (!rows.length) {
        return res.status(404).json({ success: false });
      }

      /* hapus file lama */
      const oldUrl = rows[0].url;
      if (oldUrl?.startsWith("/media/")) {
        const oldPath = path.join(
          __dirname,
          "..",
          "uploads",
          oldUrl.replace("/media/", "")
        );

        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      const newUrl = `/media/videos/${req.file.filename}`;

      await db.query(
        "UPDATE videos SET url=? WHERE id=?",
        [newUrl, id]
      );

      res.json({ success: true });
    } catch (err) {
      console.error("PUT /videos/:id/replace error:", err);
      res.status(500).json({ success: false });
    }
  }
);

/* =======================
   DELETE VIDEO
======================= */
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query(
      "SELECT url FROM videos WHERE id=?",
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false });
    }

    const videoUrl = rows[0].url;

    if (videoUrl?.startsWith("/media/")) {
      const filePath = path.join(
        __dirname,
        "..",
        "uploads",
        videoUrl.replace("/media/", "")
      );

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await db.query("DELETE FROM videos WHERE id=?", [id]);

    res.json({ success: true });
  } catch (err) {
    console.error("DELETE /videos error:", err);
    res.status(500).json({ success: false });
  }
});

export default router;
