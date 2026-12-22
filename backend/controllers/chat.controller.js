const { Op, Sequelize, literal, col } = require("sequelize");
const User = require("../models/user-model");
const ChatRoom = require("../models/chat-room-model");
const { sendError, sendSuccess } = require("../utils/response");
const db = require("../utils/db-connection");
const Room = require("../models/room-model");
const { randomUUID } = require("crypto");
const { UserModel } = require("../models/associations");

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
    const { roomName } = req.params;
    if (!roomName) {
      return sendError(res, { message: "room name require." }, 400);
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 30));
    const offset = (page - 1) * limit;

    const { count, rows } = await ChatRoom.findAndCountAll({
      attributes: [
        "senderId",
        "receiverId",
        [Sequelize.col("sender.name"), "username"],
        "message",
        "url",
        "mimetype",
        "key",
        "size",
        "originalName",
        "createdAt",
      ],
      where: {
        roomName,
      },
      include: [
        {
          model: User,
          as: "sender",
          attributes: [],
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
      message: error.message || "Internal server error.",
    });
  }
};

const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;

    const conversations = await Room.findAll({
      attributes: ["id", "roomName", [col("receiver.name"), "name"]],
      include: {
        model: User,
        as: "receiver",
        attributes: [],
      },
      raw: true,
    });
    sendSuccess(res, conversations);
  } catch (error) {
    console.error(error);
    sendError(res, { message: error.message || "Internal Server Error" });
  }
};

const createRoom = async (req, res) => {
  const transaction = await db.transaction();
  try {
    const senderId = req.user.id;
    const { receiverEmail } = req.body;

    if (!receiverEmail) {
      return sendError(res, { message: "Receiver email is required." }, 400);
    }
    const receiver = await User.findOne({
      attributes: ["id"],
      where: { email: receiverEmail },
      transaction,
    });
    if (!receiver) {
      return sendError(res, { message: "Receiver not found." }, 404);
    }

    if (Number(senderId) === receiver.id) {
      return sendError(
        res,
        { message: "You cannot send a message to yourself." },
        400,
      );
    }

    if (!receiver) {
      return sendError(res, { message: "Receiver not found." }, 404);
    }
    const roomName = randomUUID();
    const room = await Room.create(
      { receiverId: receiver.id, senderId, roomName },
      { transaction },
    );
    transaction.commit();
    return sendSuccess(res, { room }, "Room Created!!!", 201);
  } catch (error) {
    transaction.rollback();
    return sendError(res, {
      message: error?.message || "Internal Server Error",
    });
  }
};

module.exports = {
  sendMessage,
  getMessages,
  getConversations,
  createRoom,
};
