const { Server } = require("socket.io");
const socketAuth = require("./middleware");
const chatHandler = require("./handlers/chat");
const personalChatHandler = require("./handlers/personal-chat");
const typingHandler = require("./handlers/typing-handler");

module.exports = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "http://127.0.0.1:5500",
      methods: ["get", "post"],
      credentials: true,
    },
  });
  socketAuth(io);

  io.on("connection", (socket) => {
    chatHandler(socket, io);
    personalChatHandler(socket, io);
    typingHandler(socket, io);
  });
  return io;
};
