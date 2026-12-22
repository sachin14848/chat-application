const { DataTypes } = require("sequelize");
const db = require("../utils/db-connection");

const Room = db.define("Room", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  senderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  receiverId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  roomName: {
    type: DataTypes.STRING(500),
    allowNull: false,
    unique: true,
  },
});

module.exports = Room;
