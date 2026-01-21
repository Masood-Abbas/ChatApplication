import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
});

// Track connected users
// { username: socket.id }
const connectedUsers = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Register user and join a private room with their username
  socket.on("registerUser", (username) => {
    connectedUsers[username] = socket.id;

    // Join a room with their own username for private messages
    socket.join(username);

    // Broadcast updated users list to everyone
    io.emit("usersList", Object.keys(connectedUsers));
  });

  // Notify others when a user joins the group
  socket.on("joinRoom", (username) => {
    socket.broadcast.emit("roomNotice", username);
  });

  // Group chat
  socket.on("chatMessage", (msg) => {
    io.emit("chatMessage", msg); // broadcast to all
  });

  // Typing notifications
  socket.on("typing", (username) => {
    socket.broadcast.emit("typing", username);
  });
  socket.on("stopTyping", (username) => {
    socket.broadcast.emit("stopTyping", username);
  });

  // Private messages using rooms
  socket.on("privateMessage", ({ from, to, message }) => {
    // Send message to the "room" of the recipient
    io.to(to).emit("privateMessage", { from, message });
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    const user = Object.keys(connectedUsers).find(
      (key) => connectedUsers[key] === socket.id
    );
    if (user) {
      delete connectedUsers[user];
      io.emit("usersList", Object.keys(connectedUsers));
    }
    console.log("User disconnected:", socket.id);
  });
});

server.listen(3000, () => {
  console.log("Socket server running on port 3000");
});
