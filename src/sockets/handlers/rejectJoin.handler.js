const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const handleRejectJoin = (socket, io) => ({ socketId }) => {
  const rejecterData = roomService.getUserData(socket.id);
  if (!rejecterData) return;

  const room = roomService.getRoomById(rejecterData.roomId);
  if (!room) return;

  const isOwnerOrAdmin = roomService.isUserOwnerOrAdmin(socket.id, rejecterData.roomId);
  if (!isOwnerOrAdmin) return;

  const userData = roomService.getUserData(socketId);
  if (userData && userData.roomRequest) {
    // Remove the user's pending request
    roomService.removeUser(socketId);
    
    // Notify all admins and owner that this request has been resolved
    const owner = room.getOwner();
    const admins = roomService.getRoomAdmins(rejecterData.roomId);
    
    if (owner) {
      io.to(owner.id).emit(SOCKET_EVENTS.JOIN_REQUEST_RESOLVED, { socketId });
    }
    admins.forEach(admin => {
      io.to(admin.id).emit(SOCKET_EVENTS.JOIN_REQUEST_RESOLVED, { socketId });
    });
  }
};

module.exports = handleRejectJoin;
