const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const handleRevokeAdmin = (socket, io) => ({ socketId }) => {
  const requesterData = roomService.getUserData(socket.id);
  if (!requesterData) return;

  const room = roomService.getRoomById(requesterData.roomId);
  if (!room) return;

  const userToDemote = roomService.getUserData(socketId);
  if (!userToDemote || userToDemote.roomId !== requesterData.roomId) return;

  // User must be an admin to be demoted
  if (!userToDemote.isAdmin) return;

  const isOwner = roomService.isUserOwner(socket.id, requesterData.roomId);
  const owner = room.getOwner();

  // Permission check:
  // 1. Owner can revoke anyone's admin rights
  // 2. If no owner exists, admins can revoke other admins' rights
  if (!isOwner) {
    if (owner) {
      // Owner exists but requester is not the owner
      return;
    }
    // No owner exists, requester must be admin
    if (!requesterData.isAdmin) {
      return;
    }
  }

  roomService.revokeUserAdmin(socketId);
  
  // Notify the user they've been demoted
  io.to(socketId).emit(SOCKET_EVENTS.USER_DEMOTED_FROM_ADMIN, {
    isAdmin: false,
  });
  
  roomService.addLog(requesterData.roomId, "user_demoted", `${userToDemote.username}'s admin rights were revoked`, { 
    username: userToDemote.username, 
    revokedBy: requesterData.username 
  });

  io.to(requesterData.roomId).emit(SOCKET_EVENTS.UPDATE_USERS, {
    users: roomService.getRoomUsers(requesterData.roomId),
  });

  io.to(requesterData.roomId).emit(SOCKET_EVENTS.UPDATE_LOGS, {
    logs: roomService.getRoomLogs(requesterData.roomId),
  });
};

module.exports = handleRevokeAdmin;
