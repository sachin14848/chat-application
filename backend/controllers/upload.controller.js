const { sendError, sendSuccess } = require("../utils/response");
const path = require("path");
const { randomUUID } = require("crypto");
const { PutObjectCommand } = require("@aws-sdk/client-s3");
const s3 = require("../config/s3");
const getFileUrl = require("../utils/s3-url");
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return sendError(res, { message: "Please select a file" }, 400);
    }
    const fileExtension = path.extname(req.file.originalname);
    const fileName = `${randomUUID()}${fileExtension}`;
    const key = `chat-app/${fileName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: key,
      Body: req.file.buffer,
      ContentType: req.file.mimetype,
    });
    await s3.send(command);
    const fileUrl = await getFileUrl(key);
    // const fileUrl = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
    return sendSuccess(
      res,
      {
        fileName,
        key,
        url: fileUrl,
        mimetype: req.file.mimetype,
        originalName: fileExtension,
        size: req.file.size
      },
      "File uploaded successfully",
    );
  } catch (error) {
    console.error("S3 Upload Error:", error);
    sendError(res, { message: error.message });
  }
};

module.exports = { uploadFile };
