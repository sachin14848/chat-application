module.exports = (socket, io) => {
  const { name, id } = socket.user;
  socket.on("join-room", (roomName) => {
    console.log("Room name", roomName);
    socket.join(roomName);
  });
  socket.on("new-message", ({ message, roomName }) => {
    console.log("message", message, "Room Name", roomName);
    io.to(roomName).emit("new-message", {
      senderId: id,
      username: name,
      message: message,
      createdAt: new Date().toISOString(),
    });
  });
};
