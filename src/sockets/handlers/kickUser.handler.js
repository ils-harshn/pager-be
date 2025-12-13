const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const handleKickUser = (socket, io) => ({ socketId }) => {
  const kickerData = roomService.getUserData(socket.id);
  if (!kickerData) return;

  const room = roomService.getRoomById(kickerData.roomId);
  if (!room) return;

  const isOwnerOrAdmin = roomService.isUserOwnerOrAdmin(socket.id, kickerData.roomId);
  if (!isOwnerOrAdmin) return;

  const userToKick = roomService.getUserData(socketId);
  if (!userToKick || userToKick.roomId !== kickerData.roomId) return;

  const socketToKick = io.sockets.sockets.get(socketId);

  if (socketToKick) {
    socketToKick.emit(SOCKET_EVENTS.USER_KICKED, {
      reason: "You were kicked by the room owner",
    });

    roomService.addLog(kickerData.roomId, "user_kicked", `${userToKick.username} was kicked from the room`, { username: userToKick.username, kickedBy: kickerData.username });

    roomService.removeUser(socketId);
    socketToKick.disconnect(true);

    io.to(kickerData.roomId).emit(SOCKET_EVENTS.UPDATE_USERS, {
      users: roomService.getRoomUsers(kickerData.roomId),
    });
    
    io.to(kickerData.roomId).emit(SOCKET_EVENTS.UPDATE_LOGS, {
      logs: roomService.getRoomLogs(kickerData.roomId),
    });
  }
};

module.exports = handleKickUser;
