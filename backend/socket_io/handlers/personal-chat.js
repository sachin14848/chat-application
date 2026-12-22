const { getUserByEmail } = require("../../services/user-service");
const { createChat } = require("../../services/chat-service");

module.exports = (socket, io) => {
  const { name, id } = socket.user;
  socket.on("join-room", (roomName) => {
    socket.join(roomName);
  });
  socket.on("new-message", async ({ message, roomName }) => {
    // console.log("message", message, "Room Name", roomName.split('-'));
    const { receiverId } = await getUserByEmail(roomName);
    await createChat(id, receiverId, roomName, message);
    io.to(roomName).emit("new-message", {
      senderId: id,
      username: name,
      message: message,
      createdAt: new Date().toISOString(),
    });
  });
  socket.on("typing", ({ message, roomName }) => {
    io.to(roomName).emit("typing", {
      username: name,
      message: message,
    });
  });
};
