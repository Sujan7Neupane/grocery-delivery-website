import express from "express";
import http from "http";
import { Server } from "socket.io";
import "dotenv/config";
import axios from "axios";

const port = process.env.PORT || 4000;

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.NEXT_BASE_URL,
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("identity", async (userId) => {
    if (!userId) return;
    try {
      await axios.post(`${process.env.NEXT_BASE_URL}/api/socket/connect`, {
        userId,
        socketId: socket.id,
      });
    } catch (err) {
      console.error("identity failed:", err.response?.status, err.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(port, () => {
  console.log(`server is up and running in ${port}`);
});
