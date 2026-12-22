const ChatRoom = require("../models/chat-room-model");

const createChat = async (
  senderId,
  receiverId,
  roomName,
  message,
  attachment,
) => {
  // const att = attachment
  return await ChatRoom.create({
    senderId,
    receiverId,
    roomName,
    message: message ?? null,
    ...attachment
  });
};

module.exports = { createChat };
