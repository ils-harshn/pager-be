const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const handleMakeAdmin = (socket, io) => ({ socketId }) => {
  const requesterData = roomService.getUserData(socket.id);
  if (!requesterData) return;

  const room = roomService.getRoomById(requesterData.roomId);
  if (!room) return;

  // Only owner can make admins
  const isOwner = roomService.isUserOwner(socket.id, requesterData.roomId);
  if (!isOwner) return;

  const userToPromote = roomService.getUserData(socketId);
  if (!userToPromote || userToPromote.roomId !== requesterData.roomId) return;

  // Don't promote owner or already admin
  if (userToPromote.owner || userToPromote.isAdmin) return;

  roomService.makeUserAdmin(socketId);
  
  // Notify the user they've been promoted
  io.to(socketId).emit(SOCKET_EVENTS.USER_PROMOTED_TO_ADMIN, {
    isAdmin: true,
  });
  
  roomService.addLog(requesterData.roomId, "user_promoted", `${userToPromote.username} was promoted to admin`, { 
    username: userToPromote.username, 
    promotedBy: requesterData.username 
  });

  io.to(requesterData.roomId).emit(SOCKET_EVENTS.UPDATE_USERS, {
    users: roomService.getRoomUsers(requesterData.roomId),
  });

  io.to(requesterData.roomId).emit(SOCKET_EVENTS.UPDATE_LOGS, {
    logs: roomService.getRoomLogs(requesterData.roomId),
  });
};

module.exports = handleMakeAdmin;
