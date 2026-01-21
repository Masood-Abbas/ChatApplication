import express from "express";
import http from "http";
import { Server, Socket } from "socket.io";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

const connectedUsers = {}; 

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);
  console.log("connectedUsers",connectedUsers)
//   register New user
  socket.on("registerUser", (username) => {
    connectedUsers[username] = socket.id;

    socket.broadcast.emit("usersList", Object.keys(connectedUsers));
  });

  socket.on("joinRoom", (username) => {
    socket.broadcast.emit("roomNotice", username);
  });

  socket.on("chatMessage", (msg) => {
    socket.broadcast.emit("chatMessage", msg);
  });

  socket.on("typing", (username) => {
    socket.broadcast.emit("typing", username);
  });

  socket.on("stopTyping", (username) => {
    socket.broadcast.emit("stopTyping", username);
  });

  socket.on("privateMessage", ({ from, to, message }) => {
    const targetSocketId = connectedUsers[to];
    if (targetSocketId) {
      io.to(targetSocketId).emit("privateMessage", {
        from,
        message,
      });
    }
  });

  socket.on("disconnect", () => {
    const user = Object.keys(connectedUsers).find(
      (key) => connectedUsers[key] === socket.id
    );

    if (user) delete connectedUsers[user];

    io.emit("usersList", Object.keys(connectedUsers));
    console.log("User disconnected:", socket.id);
  });
});

server.listen(3000, () => {
  console.log("Socket server running on port 3000");
});
