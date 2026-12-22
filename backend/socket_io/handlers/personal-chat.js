const { getUserByEmail } = require("../../services/user.service");
const { createChat } = require("../../services/chat.service");

module.exports = (socket, io) => {
  const { name, id } = socket.user;
  socket.on("join-room", (roomName) => {
    socket.join(roomName);
  });
  socket.on("new-message", async ({ message, roomName, attachment }) => {
    // console.log("message", message, "Room Name", roomName.split('-'));
    console.log("Attachment:", attachment)
    const { receiverId, senderId } = await getUserByEmail(roomName);
    const receiver = receiverId === id ? senderId: receiverId;
    await createChat(id, receiver, roomName, message ?? null, attachment);
    io.to(roomName).emit("new-message", {
      senderId: id,
      username: name,
      message: message ?? null,
      createdAt: new Date().toISOString(),
      ...attachment
    });
  });
};
