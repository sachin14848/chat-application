const express = require('express');
const chatController = require('../controllers/chat-controller');
const authMiddleware = require('../middleware/auth-middleware');

const router = express.Router();

// Send message
router.post('/send', authMiddleware, chatController.sendMessage);

// Get messages between two users
router.get('/:receiverId/messages', authMiddleware, chatController.getMessages);

// Get all conversations
router.get('/conversations', authMiddleware, chatController.getConversations);

// Delete message
router.delete('/message/:messageId', authMiddleware, chatController.deleteMessage);


module.exports = router;