const express = require('express');
const chatController = require('../controllers/chat.controller');
const authMiddleware = require('../middleware/auth-middleware');

const router = express.Router();

// Send message
router.post('/send', authMiddleware.authentication, chatController.sendMessage);

// Get messages between two users
router.get('/:roomName/messages', authMiddleware.authentication, chatController.getMessages);

// Get all conversations
router.get('/conversations', authMiddleware.authentication, chatController.getConversations);
router.post('/room', authMiddleware.authentication, chatController.createRoom);

// Delete message
// router.delete('/message/:messageId', authMiddleware, chatController.deleteMessage);


module.exports = router;