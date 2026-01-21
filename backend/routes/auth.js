import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../db.js";

const router = express.Router();

/* =======================
   LOGIN
======================= */
router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username dan password wajib diisi" });
  }

  try {
    const [rows] = await db.query(
      "SELECT id, username, password, role FROM users WHERE username = ?",
      [username]
    );

    if (!rows.length) {
      return res
        .status(401)
        .json({ message: "Username atau password salah" });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res
        .status(401)
        .json({ message: "Username atau password salah" });
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        role: user.role,
      },
      process.env.JWT_SECRET || "bulletin_secret_key",
      { expiresIn: "1d" }
    );

    // ✅ SIMPAN TOKEN KE COOKIE
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false, // true kalau sudah https
      maxAge: 24 * 60 * 60 * 1000,
    });

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* =======================
   LOGOUT
======================= */
router.post("/logout", (_req, res) => {
  res.clearCookie("token");
  res.json({ success: true });
});

export default router;
