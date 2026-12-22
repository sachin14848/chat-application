const UserModel = require("./user-model");
const ChatRoom = require("./chat-room-model");
const Room = require("./room-model");

// ================= CHAT ROOM ASSOCIATIONS =================

// User sends multiple chat messages
UserModel.hasMany(ChatRoom, {
  foreignKey: "senderId",
  as: "sentMessages",
});

UserModel.hasMany(ChatRoom, {
  foreignKey: "receiverId",
  as: "receivedMessages",
});

ChatRoom.belongsTo(UserModel, {
  foreignKey: "senderId",
  as: "sender",
});

ChatRoom.belongsTo(UserModel, {
  foreignKey: "receiverId",
  as: "receiver",
});

// ================= ROOM ASSOCIATIONS =================

UserModel.hasMany(Room, {
  foreignKey: "senderId",
  as: "sentRoomMessages",
});

UserModel.hasMany(Room, {
  foreignKey: "receiverId",
  as: "receivedRoomMessages",
});

Room.belongsTo(UserModel, {
  foreignKey: "senderId",
  as: "sender",
});

Room.belongsTo(UserModel, {
  foreignKey: "receiverId",
  as: "receiver",
});

// Room - ChatRoom associations

Room.hasMany(ChatRoom, {
  foreignKey: "roomName",
  sourceKey: "roomName",
  as: "messages",
});

ChatRoom.belongsTo(Room, {
  foreignKey: "roomName",
  targetKey: "roomName",
  as: "room",
});

module.exports = {
  UserModel,
  ChatRoom,
  Room,
};
