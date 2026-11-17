import express from "express";
import http from "http";
import { Server } from "socket.io";
import "dotenv/config";
import axios from "axios";

const port = process.env.PORT || 4000;

const app = express();
const server = http.createServer(app);
app.use(express.json());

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

  socket.on("update-location", async ({ userId, latitude, longitude }) => {
    if (!userId) return;

    console.log(userId, latitude, longitude);

    try {
      const location = {
        type: "Point",
        coordinates: [longitude, latitude],
      };

      await axios.post(
        `${process.env.NEXT_BASE_URL}/api/socket/update-location`,
        {
          userId,
          location,
        },
      );
    } catch (err) {
      console.error("location update:", err.response?.status, err.message);
      // console.log(err);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// 1. sending to specific id using socketId
// 2. event and data to send

// socketId -	Identifies which connected client should receive the event
// event -	Name of the Socket.IO event
// data -	Information we want to send

//handled inside lib>emitEventHandler
app.post("/notify", (req, res) => {
  const { event, data, socketId } = req.body;

  // console.log("Event:", event);
  // console.log("Target socket:", socketId);

  if (socketId) {
    io.to(socketId).emit(event, data);
  } else {
    io.emit(event, data);
  }

  return res.status(200).json({ success: true });
});

server.listen(port, () => {
  console.log(`server is up and running in ${port}`);
});
