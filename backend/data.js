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
// group Chat
const Room="join_Room"
// private Chat
const user={}
// create web socket io 
io.on("connection",(socket)=>{
    console.log("a user connected  ",socket.id)
    // register user for private message
    socket.on("registerUser",(userName)=>{
        user[userName]=socket.id
        console.log("register User",userName,socket.id)
    })
    // private user
    socket.on("privateMessage",({to,message,from})=>{
        const reciverId=user[to]
        if(reciverId){
            io.to(reciverId).emit("privateMessage",{from,message})
        }
    })
    // disconnect user 
    socket.on("disconect",()=>{
        for(let user in user){
            if(user[user]===socket.id){
                delete user[user]
            }
        }
    })
    // to join the Room
    socket.on("joinRoom",async (userName)=>{
        // to join Room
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