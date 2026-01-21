import express from "express";
import db from "../db.js";
import { broadcastReload } from "./stream.js";

const router = express.Router();
const TEXT_MAX = 100;

/* =============================
   GET ACTIVE TICKER (DISPLAY - PUBLIC)
   Urutan: PERTAMA DIINPUT tampil dulu
============================= */
router.get("/active", async (_req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, text
      FROM footer_ticker
      WHERE is_active = 1
      ORDER BY order_index ASC, id ASC
    `);

    res.json(rows);
  } catch (err) {
    console.error("GET active ticker error:", err);
    res.status(500).json([]);
  }
});

/* =============================
   GET ALL TICKER
============================= */
router.get("/", async (_req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT *
      FROM footer_ticker
      ORDER BY order_index ASC, id ASC
    `);

    res.json(rows);
  } catch (err) {
    console.error("GET ticker error:", err);
    res.status(500).json({ success: false });
  }
});

/* =============================
   CREATE TICKER
============================= */
router.post("/", async (req, res) => {
  const { text } = req.body;

  if (!text || !text.trim() || text.length > TEXT_MAX) {
    return res.status(400).json({
      success: false,
      message: `Text wajib diisi (maks ${TEXT_MAX} karakter)`,
    });
  }

  try {
    await db.query(
      `
      INSERT INTO footer_ticker (text, order_index, is_active)
      VALUES (?, 0, 1)
      `,
      [text.trim()]
    );

    broadcastReload(); // 🔄 SSE trigger
    res.json({ success: true });
  } catch (err) {
    console.error("CREATE ticker error:", err);
    res.status(500).json({ success: false });
  }
});

/* =============================
   UPDATE TICKER
============================= */
router.put("/:id", async (req, res) => {
  const { text } = req.body;

  if (!text || text.length > TEXT_MAX) {
    return res.status(400).json({
      success: false,
      message: `Text maksimal ${TEXT_MAX} karakter`,
    });
  }

  try {
    await db.query(
      `
      UPDATE footer_ticker
      SET text = ?
      WHERE id = ?
      `,
      [text.trim(), req.params.id]
    );

    broadcastReload(); // 🔄 SSE trigger
    res.json({ success: true });
  } catch (err) {
    console.error("UPDATE ticker error:", err);
    res.status(500).json({ success: false });
  }
});

/* =============================
   TOGGLE ACTIVE / INACTIVE
============================= */
router.patch("/:id/toggle", async (req, res) => {
  try {
    await db.query(
      `
      UPDATE footer_ticker
      SET is_active = IF(is_active = 1, 0, 1)
      WHERE id = ?
      `,
      [req.params.id]
    );

    broadcastReload(); // 🔄 SSE trigger
    res.json({ success: true });
  } catch (err) {
    console.error("TOGGLE ticker error:", err);
    res.status(500).json({ success: false });
  }
});

/* =============================
   DELETE TICKER
============================= */
router.delete("/:id", async (req, res) => {
  try {
    await db.query(
      "DELETE FROM footer_ticker WHERE id = ?",
      [req.params.id]
    );

    broadcastReload(); // 🔄 SSE trigger
    res.json({ success: true });
  } catch (err) {
    console.error("DELETE ticker error:", err);
    res.status(500).json({ success: false });
  }
});

export default router;
