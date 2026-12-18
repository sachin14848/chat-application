const UserModal = require("../models/user-model");
const { verifyToken } = require("../utils/jwt");

module.exports = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error("Authentication Token is missing!"));
      }
      const verifyUser = verifyToken(token);
      if (!verifyUser) {
        return next(new Error("Token Invalid!"));
      }
      const user = await UserModal.findByPk(verifyUser.userId);
      if (!user) {
        return next(new Error("User not found!"));
      }
      socket.user = user;
      next();
    } catch (error) {
      console.log("Error connecting Socket:", error);
      return next(new Error("Internal server error!!"));
    }
  });
};
