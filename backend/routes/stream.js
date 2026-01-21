import express from "express";

const router = express.Router();
let clients = [];

/* =============================
   SSE STREAM (Display Connect)
============================= */
router.get("/", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const clientId = Date.now();
  clients.push({ id: clientId, res });

  console.log("📡 Display connected:", clientId);

  // keep-alive ping (opsional tapi recommended)
  res.write("event: ping\n");
  res.write("data: connected\n\n");

  req.on("close", () => {
    clients = clients.filter(c => c.id !== clientId);
    console.log("❌ Display disconnected:", clientId);
  });
});

/* =============================
   BROADCAST RELOAD (FIX)
============================= */
export const broadcastReload = () => {
  console.log("🔄 Broadcast reload to displays:", clients.length);

  clients.forEach(client => {
    client.res.write("event: reload\n");
    client.res.write("data: now\n\n");
  });
};

export default router;
