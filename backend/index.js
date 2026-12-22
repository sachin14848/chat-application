const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const db = require("./utils/db-connection");
const loginRouter = require("./routes/login.routes");
const signupRouter = require("./routes/signup.routes");
const chatRouter = require("./routes/chat.routes");
const userRouter = require("./routes/user.routes");
const uploadRouter = require('./routes/upload.media.routes');
const aiRoutes = require("./routes/ai.routes");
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
app.use("/api/ai", aiRoutes);


db.sync({ force: false, alter: false })
  .then(() => {
    server.listen(port, () => {
      console.log(`Server is running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Error Starting server:", error);
  });
