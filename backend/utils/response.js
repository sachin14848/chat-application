const sendSuccess = (res, data, message = "Success", statusCode = 200) => {
  return res.status(statusCode).json({
    data,
    message,
    success: true,
  });
};

const sendError = (
  res,
  error,
  statusCode = 500,
) => {
  return res.status(statusCode).json({
    error,
    success: false,
  });
};

module.exports = {
  sendError,
  sendSuccess,
};
