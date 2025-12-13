const { validateRoomId } = require("./validation.middleware");
const { errorHandler } = require("./error.middleware");

module.exports = {
  validateRoomId,
  errorHandler,
};
