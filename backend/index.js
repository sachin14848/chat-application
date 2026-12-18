const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const db = require("./utils/db-connection");
const loginRouter = require("./routers/login");
const signupRouter = require("./routers/signup");
const chatRouter = require("./routers/chat-router");
require("dotenv").config();
require("./models/associations");
const { createServer } = require("node:http");
const { Server } = require("socket.io");
// const http = require("http");

// const WebSocket = require("ws");

const port = process.env.PORT || 4000;

const app = express();
app.use(express.json());
app.use(morgan());
app.use(cors());
const path = require("path");
const server = createServer(app);
const io = new Server(server);
io.on('connection', (socket)=> {
    console.log("User connected:", socket.id);
    socket.on('chat-message', (message)=>{
        io.emit('chat-message', message)
    })

})

// app.use('/api', (req, res, next)=> next());
app.use("/api/sign-up", signupRouter);
app.use("/api/login", loginRouter);
app.use("/api/chat", chatRouter);
app.use("/", (req, res) => {
  res.sendFile(path.join(__dirname, "view", "home.html"));
});

// const server = http.createServer(app);

// const wss = new WebSocket.Server({
//     server: server,
// });

// wss.on("connection", (ws, req) => {
//     console.log("WebSocket client connected!");

//     ws.on("message", (message) => {
//         console.log("Received:", message.toString());

//         wss.clients.forEach((client) => {
//             if (client.readyState === WebSocket.OPEN) {
//                 client.send(message.toString());
//             }
//         });
//     });

//     ws.on("close", () => {
//         console.log("Client disconnected");
//     });

//     ws.on("error", (error) => {
//         console.error("Socket error:", error);
//     });
// });

db.sync({ force: false, alter: false })
  .then(() => {
    server.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Error Starting server:", error);
  });
