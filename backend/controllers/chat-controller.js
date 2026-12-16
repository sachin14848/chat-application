const { Op } = require("sequelize");
const User = require("../models/user-model");
const ChatRoom = require("../models/chat-room-model");

const sendMessage = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId, message } = req.body;

    if (!receiverId || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Receiver ID and message are required.",
      });
    }

    if (Number(senderId) === Number(receiverId)) {
      return res.status(400).json({
        success: false,
        message: "You cannot send a message to yourself.",
      });
    }

    const receiver = await User.findByPk(receiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "Receiver not found.",
      });
    }

    const newMessage = await ChatRoom.create({
      senderId,
      receiverId,
      message: message.trim(),
    });

    return res.status(201).json({
      success: true,
      message: "Message sent successfully.",
      data: newMessage,
    });
  } catch (error) {
    console.error("Send Message Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

const getMessages = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId } = req.params;

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
    const offset = (page - 1) * limit;

    const receiver = await User.findByPk(receiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const { count, rows } = await ChatRoom.findAndCountAll({
      where: {
        [Op.or]: [
          {
            senderId,
            receiverId,
          },
          {
            senderId: receiverId,
            receiverId: senderId,
          },
        ],
      },
      include: [
        {
          model: User,
          as: "sender",
          attributes: ["id", "name"],
        },
        {
          model: User,
          as: "receiver",
          attributes: ["id", "name"],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit,
      offset,
      distinct: true,
    });

    return res.status(200).json({
      success: true,
      message: "Messages fetched successfully.",
      data: rows.reverse(),
      pagination: {
        totalMessages: count,
        currentPage: page,
        totalPages: Math.ceil(count / limit),
        limit,
      },
    });
  } catch (error) {
    console.error("Get Messages Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const messages = await ChatRoom.findAll({
      where: {
        [Op.or]: [{ senderId: userId }, { receiverId: userId }],
      },
      include: [
        {
          model: User,
          as: "sender",
          attributes: ["id", "name"],
        },
        {
          model: User,
          as: "receiver",
          attributes: ["id", "name"],
        },
      ],
      order: [["createdAt", "DESC"]],
      limit: 500,
    });

    // Keep only the latest message per conversation partner
    const conversationMap = new Map();

    messages.forEach((msg) => {
      const partner =
        Number(msg.senderId) === Number(userId) ? msg.receiver : msg.sender;

      if (!partner) return;

      const partnerId = Number(partner.id);

      if (!conversationMap.has(partnerId)) {
        conversationMap.set(partnerId, {
          user: partner,
          lastMessage: msg,
          lastMessageTime: msg.createdAt,
        });
      }
    });

    return res.status(200).json({
      success: true,
      message: "Conversations fetched successfully.",
      data: Array.from(conversationMap.values()),
    });
  } catch (error) {
    console.error("Get Conversations Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

module.exports = {
  sendMessage,
  getMessages,
  getConversations
};
