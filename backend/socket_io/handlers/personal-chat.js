module.exports = (socket, io) => {
  const username = socket.user.name;
  console.log(username)
  socket.on("join-room", (roomName) => {
    console.log("Room name",roomName)
    socket.join(roomName);
  });
  socket.on("new-message", ({ message, roomName }) => {
    console.log("message", message, "Room Name", roomName)
    io.to(roomName).emit("new-message", { username, message });
  });
};
