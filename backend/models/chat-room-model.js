const { DataTypes } = require("sequelize");
const db = require("../utils/db-connection");

const ChatRoom = db.define("ChatRoom", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  roomName: {
    type: DataTypes.STRING(500),
    allowNull: false,
  },
  receiverId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  senderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  message: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  url: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  mimetype: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  originalName: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  key: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  size: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
});

module.exports = ChatRoom;
