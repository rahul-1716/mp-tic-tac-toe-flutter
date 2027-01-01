const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const port = process.env.PORT;

var server = http.createServer(app);
const Room = require("./models/room");
var io = require("socket.io")(server);

app.use(express.json());

const DB = process.env.MONGO_DB_URI;

io.on("connection", (socket) => {
  console.log("connected!");
  socket.on("createRoom", async ({ nickname }) => {
    console.log(`${nickname}`);
    //room is created
    try {
      let room = new Room();
      let player = {
        socketID: socket.id,
        nickname,
        playerType: "X",
      };

      room.players.push(player);
      room.turn = player;

      room = await room.save();

      console.log(room);
      const roomId = room._id.toString();

      socket.join(roomId);

      io.to(roomId).emit("createRoomSuccess", room);
    } catch (e) {
      console.log(e);
    }
  });

  socket.on("joinRoom", async ({ nickname, roomId }) => {
    try {
      if (!roomId.match(/^[0-9a-fA-F]{24}$/)) {
        socket.emit("errorOccured", "Please enter a valid room ID.");
        return;
      }
      let room = await Room.findById(roomId);
      if (room.isJoin) {
        let player = {
          nickname,
          socketId: socket.id,
          playerType: "O",
        };
        socket.join(roomId);
        room.players.push(player);
        room = await room.save();
        io.to(roomId).emit("joinRoomSuccess", room);
        
      } else {
        socket.emit("errorOccured", "The game is in progress, try again later");
      }
    } catch (error) {
      console.log(error);
    }
  });
});

mongoose
  .connect(DB)
  .then(() => {
    console.log("DB connected successfully");
  })
  .catch(() => {
    console.log("Error during DB connection");
  });
server.listen(port, "0.0.0.0", () => {
  console.log(`Server started and running on PORT : ${port}`);
});
