const typingHandler = (socket, io) => {

  // User starts typing
  socket.on("typing-start", ({ roomName, username }) => {
    if (!roomName) return;

    socket.to(roomName).emit("user-typing", {
      username,
      roomName,
    });
  });

  // User stops typing
  socket.on("typing-stop", ({ roomName, username }) => {
    if (!roomName) return;

    socket.to(roomName).emit("user-stop-typing", {
      username,
      roomName,
    });
  });

};

module.exports = typingHandler;