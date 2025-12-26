require("dotenv").config();
const express = require("express");
const http = require("http");           // 🔴 Socket.IO এর জন্য MUST
const cors = require("cors");
const { Server } = require("socket.io");

const dbConnection = require("./config/dbConnection");
const routes = require("./route");

const app = express();
const PORT = 3000;

/* ===================== MIDDLEWARE ===================== */
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));
app.use(express.json());

/* ===================== DATABASE ===================== */
dbConnection();

/* ===================== ROUTES ===================== */
app.use(routes);

/* ===================== HTTP SERVER ===================== */
// ❗ express app কে http server এর ভিতরে wrap করতে হবে
const server = http.createServer(app);

/* ===================== SOCKET.IO ===================== */
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// 🔥 io কে express app এর সাথে attach করলাম
app.set("io", io);

/* ===================== SOCKET EVENTS ===================== */
io.on("connection", (socket) => {
  console.log("🟢 Client connected:", socket.id);

  // ✅ CLIENT → ROOM JOIN
  socket.on("join-room", (roomId) => {
    socket.join(roomId);
    console.log("👤 Joined room:", roomId);
  });

  // ✅ AGENT → LIVE LOCATION
  socket.on("agent-location", ({ parcelId, lat, lng }) => {
    console.log("📍 Agent location:", lat, lng);

    // সবাইকে পাঠাচ্ছি (customer + admin)
    io.emit("live-location", {
      parcelId,
      lat,
      lng,
    });
  });

  socket.on("disconnect", () => {
    console.log("🔴 Client disconnected:", socket.id);
  });
});

/* ===================== TEST ROUTE ===================== */
app.get("/", (req, res) => {
  res.send("Server + Socket.IO running");
});

/* ===================== START SERVER ===================== */
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
