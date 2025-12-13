const { SOCKET_EVENTS } = require("../constants");
const {
  handleJoinRoom,
  handleApproveJoin,
  handleRejectJoin,
  handleMessage,
  handleDisconnect,
  handleKickUser,
  handleMakeAdmin,
  handleRevokeAdmin,
} = require("./handlers");

module.exports = function (io) {
  io.on(SOCKET_EVENTS.CONNECTION, (socket) => {
    socket.on(SOCKET_EVENTS.JOIN_ROOM, handleJoinRoom(socket, io));
    socket.on(SOCKET_EVENTS.APPROVE_JOIN, handleApproveJoin(socket, io));
    socket.on(SOCKET_EVENTS.REJECT_JOIN, handleRejectJoin(socket, io));
    socket.on(SOCKET_EVENTS.KICK_USER, handleKickUser(socket, io));
    socket.on(SOCKET_EVENTS.MAKE_ADMIN, handleMakeAdmin(socket, io));
    socket.on(SOCKET_EVENTS.REVOKE_ADMIN, handleRevokeAdmin(socket, io));
    socket.on(SOCKET_EVENTS.MESSAGE, handleMessage(socket, io));
    socket.on(SOCKET_EVENTS.DISCONNECT, handleDisconnect(socket, io));
  });
};
