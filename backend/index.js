const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const db = require("./utils/db-connection");
const loginRouter = require("./routers/login");
const signupRouter = require("./routers/signup");
const chatRouter = require("./routers/chat-router");
const userRouter = require("./routers/user-router");
const uploadRouter = require('./routers/upload-media-router');
require("dotenv").config();
require("./models/associations");
const { createServer } = require("node:http");
const socketIo = require('./socket_io')

const port = process.env.PORT || 4000;

const app = express();
app.use(express.json());
app.use(morgan());
app.use(cors());
const server = createServer(app);
socketIo(server);

app.use("/api/sign-up", signupRouter);
app.use("/api/login", loginRouter);
app.use("/api/chat", chatRouter);
app.use("/api/user", userRouter);
app.use("/api/upload", uploadRouter);


db.sync({ force: false, alter: false })
  .then(() => {
    server.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Error Starting server:", error);
  });
