const Room = require("../models/room-model");
const User = require("../models/user-model");

const getUserByEmail = async (roomName) => {
  try {
    return await Room.findOne({ attributes: ["receiverId", "senderId"], where: { roomName } });
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getUserByEmail,
};
