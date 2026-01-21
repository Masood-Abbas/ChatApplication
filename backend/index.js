import { createServer } from 'node:http';
import express from 'express';
import { Server } from 'socket.io';
const PORT=process.env.PORT||3000

const app = express();
const server = createServer(app);

// socket io
const io = new Server(server,{
    cors:{
        origin:"*"
    }
});

// create web socket io 
const Room="join_Room"
io.on("connection",(socket)=>{
    console.log("a user connected  ",socket.id)

    // to join the Room
    socket.on("joinRoom",async (userName)=>{
        console.log(`${userName} is joining the Room`)
        await socket.join(Room)
        // to send all
        // io.to(Room).emit("roomNotice",userName)
        // to broadcast except current user
        socket.to(Room).emit("roomNotice",userName)
    })
    // to message
    socket.on("chatMessage",(msg)=>{
        socket.to(Room).emit("chatMessage",msg)
    })
    // typing
    socket.on("typing",(userName)=>{
        socket.to(Room).emit("typing",userName)
    })
    // stop typing
    socket.on("stopTyping",(userName)=>{
        socket.to(Room).emit("stopTyping",userName)
    })
})
server.listen(PORT, () => {
  console.log(`server running at http://localhost:${PORT}`);
});