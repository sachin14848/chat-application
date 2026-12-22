const UserModel = require("../models/user-model");
const { sendError, sendSuccess } = require("../utils/response");
const { compare, getHash } = require("../utils/bcrypt");
const { generateToken } = require("../utils/jwt");
const { Op } = require("sequelize");
const db = require("../utils/db-connection");

const createUser = async (req, res) => {
  const transaction = await db.transaction();
  try {
    const { name, email, password, phone } = req.body;
    console.log(email);
    const existUser = await UserModel.findOne({
      attributes: ["id", "email"],
      where: { [Op.or]: [{ email }, { phone }] },
      transaction,
    });
    if (existUser) {
      console.log("Email", existUser.email);
      transaction.rollback();
      return sendError(res, { message: "email or phone already exist" }, 409);
    }
    const hashPassword = await getHash(password);
    const user = await UserModel.create(
      {
        name,
        email,
        phone,
        password: hashPassword,
      },
      { transaction },
    );
    transaction.commit();
    return sendSuccess(res, { id: user.id }, "User create Successful!", 201);
  } catch (error) {
    transaction.rollback();
    return sendError(res, { message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await UserModel.findOne({
      attributes: ["id", "password", "name"],
      where: { email },
    });
    if (!user) {
      return sendError(res, { message: "User not found with email" }, 404);
    }
    const isPasswordMatch = await compare(password, user.password);
    if (!isPasswordMatch) {
      return sendError(res, { message: "Email and password not match!" }, 400);
    }
    const payload = {
      userId: user.id,
      name: user.name,
    };
    const token = generateToken(payload);
    return sendSuccess(
      res,
      { token, name: user.name, id: user.id },
      "Login Successful!",
    );
  } catch (error) {
    return sendError(res, { message: error.message });
  }
};

const updateUser = (req, res) => {};

const getAllUser = async (req, res) => {
  try {
    const user = req.user;
    const users = await UserModel.findAll({
      attributes: ["id", "name", "email"],
      where: { id: { [Op.ne]: user.id } },
    });
    return sendSuccess(res, users);
  } catch (error) {
    return sendError(res, { message: error.message });
  }
};

const getUserByEmailId = (req, res) => {};

const getEmail = async (req, res) => {
  try {
    const user = req.user;
    const email = await UserModel.findByPk(user.id, { attributes: ["email"] });
    if (!email) {
      return sendError(res, { message: "User not found!" }, 404);
    }
    sendSuccess(res, email);
  } catch (error) {
    return sendError(res, { message: error.message });
  }
};

module.exports = {
  createUser,
  updateUser,
  getAllUser,
  getUserByEmailId,
  login,
  getEmail,
};
