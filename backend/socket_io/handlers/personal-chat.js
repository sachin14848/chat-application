module.exports = (socket, io) => {
  const username = socket.user.name;
  socket.on("join_room", (roomName) => {
    socket.join(roomName);
  });
  socket.on("new-message", ({ message, roomName }) => {
    io.emit("new-message", { username, message });
  });
};
