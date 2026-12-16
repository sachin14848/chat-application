const UserModel = require("../models/user-model");
const { verifyToken } = require("../utils/jwt");
const { sendError } = require("../utils/response");

exports.authentication = async (req, res, next) => {
  try {
    const token = req.header("Authorization").replace('Bearer ', '');
    console.log('Token', token)
    const verifyUser = verifyToken(token);
    const user = await UserModel.findByPk(verifyUser.userId, {
      attributes: ["id", "name"],
    });
    req.user = user;
    next();
  } catch (error) {
    return sendError(res, { message: error.message||"Authentication Error!" }, 401);
  }
};
