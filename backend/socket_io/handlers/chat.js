module.exports = (socket, io) => {
  const username = socket.user.name;
  socket.on("chat-message", (message) => {
    io.emit("chat-message", { message, username });
  });
};
