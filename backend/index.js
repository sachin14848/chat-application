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
const { verifyToken } = require("./utils/jwt");
const UserModal = require("./models/user-model");
// const http = require("http");

// const WebSocket = require("ws");

const port = process.env.PORT || 4000;

const app = express();
app.use(express.json());
app.use(morgan());
app.use(cors());
const path = require("path");
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://127.0.0.1:5500",
    methods: ["GET", "POST"],
    credentials: true,
  },
});

io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error("Authentication Token is missing!"));
    }
    const verifyUser = verifyToken(token);
    if (!verifyUser) {
      return next(new Error("Token Invalid!"));
    }
    const user = await UserModal.findByPk(verifyUser.userId);
    if (!user) {
      return next(new Error("User not found!"));
    }
    socket.user = user;
    next();
  } catch (error) {
    return next(new Error("Internal server error!!"));
  }
});

io.on("connection", (socket) => {
    const username = socket.user.email;
    console.log("User connected:", username);
  socket.on("chat-message", (message) => {
    io.emit("chat-message", {message, username});
  });
});

// app.use('/api', (req, res, next)=> next());
app.use("/api/sign-up", signupRouter);
app.use("/api/login", loginRouter);
app.use("/api/chat", chatRouter);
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
