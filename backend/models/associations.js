
const UserModel = require('./user-model');
const ChatRoom = require('./chat-room-model');

// User sends multiple messages
UserModel.hasMany(ChatRoom, {
    foreignKey: 'senderId',
    as: 'sentMessages',
});

// User receives multiple messages
UserModel.hasMany(ChatRoom, {
    foreignKey: 'receiverId',
    as: 'receivedMessages',
});

// Message belongs to sender
ChatRoom.belongsTo(UserModel, {
    foreignKey: 'senderId',
    as: 'sender',
});

// Message belongs to receiver
ChatRoom.belongsTo(UserModel, {
    foreignKey: 'receiverId',
    as: 'receiver',
});

module.exports = {
    UserModel,
    ChatRoom,
};
