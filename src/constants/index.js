const SOCKET_EVENTS = require("./socket.events");

const CONFIG = {
  DEFAULT_PORT: 8000,
  CORS_ORIGIN: "*",
  CORS_METHODS: ["GET", "POST"],
};

module.exports = {
  SOCKET_EVENTS,
  CONFIG,
};
