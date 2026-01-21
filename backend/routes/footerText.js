import express from "express";
import db from "../db.js";

const router = express.Router();
const MAX_CHARS = 120;

/* =========================
   GET FOOTER TEXT
========================= */
router.get("/", async (_req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT content FROM footer_text WHERE id = 1 LIMIT 1"
    );

    res.json({
      content: rows[0]?.content || "",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ content: "" });
  }
});

/* =========================
   UPDATE FOOTER TEXT
========================= */
router.put("/", async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({
        message: "Content tidak boleh kosong",
      });
    }

    if (content.length > MAX_CHARS) {
      return res.status(400).json({
        message: `Maksimal ${MAX_CHARS} karakter`,
      });
    }

    await db.query(
      "UPDATE footer_text SET content = ? WHERE id = 1",
      [content]
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false });
  }
});

export default router;
