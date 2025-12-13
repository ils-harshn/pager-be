const SOCKET_EVENTS = {
  CONNECTION: "connection",
  DISCONNECT: "disconnect",
  JOIN_ROOM: "joinRoom",
  JOINED_ROOM: "joinedRoom",
  JOIN_REQUEST: "joinrequest",
  JOIN_REQUEST_CANCELLED: "joinrequestcancelled",
  APPROVE_JOIN: "approveJoin",
  KICK_USER: "kickUser",
  USER_KICKED: "userKicked",
  MESSAGE: "message",
  UPDATE_USERS: "updateUsers",
  UPDATE_LOGS: "updateLogs",
};

module.exports = SOCKET_EVENTS;
