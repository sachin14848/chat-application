const {DataTypes} = require('sequelize');
const db = require('../utils/db-connection');

const ChatRoom = db.define('ChatRoom', {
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
    message: {
        type: DataTypes.STRING(500),
        allowNull: false,
    }
})

module.exports = ChatRoom;