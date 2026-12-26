const express = require('express');
const http = require('http');
const mongoose = require('mongoose')
const dotenv = require('dotenv')

dotenv.config()

const app = express();
const port = process.env.PORT;

var server = http.createServer(app);

var io = require('socket.io')(server);

app.use(express.json());

const DB = process.env.MONGO_DB_URI;

io.on('connection', (socket) => {
    console.log("connected!")
})

mongoose.connect(DB).then(() => {
    console.log("DB connected successfully")
}).catch(() => {
    console.log("Error during DB connection")
})
server.listen(port, '0.0.0.0', () => {
    console.log(`Server started and running on PORT : ${port}`);
    
})