const ChatRoom = require("../models/chat-room-model");

const createChat = async (senderId, receiverId, roomName, message) => {
  return await ChatRoom.create({
    senderId,
    receiverId,
    roomName,
    message: message.trim(),
  });
};

module.exports = { createChat };
