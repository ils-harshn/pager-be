const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const handleApproveJoin = (socket, io) => ({ socketId }) => {
  const approverData = roomService.getUserData(socket.id);
  if (!approverData) return;

  const room = roomService.getRoomById(approverData.roomId);
  if (!room) return;

  const isOwnerOrAdmin = roomService.isUserOwnerOrAdmin(socket.id, approverData.roomId);
  if (!isOwnerOrAdmin) return;

  const socketOfUserToBeAdded = io.sockets.sockets.get(socketId);
  if (socketOfUserToBeAdded) {
    const data = roomService.getUserData(socketId);
    roomService.approveUserJoin(socketId, data);
    
    socketOfUserToBeAdded.join(data.roomId);
    socketOfUserToBeAdded.emit(SOCKET_EVENTS.JOINED_ROOM, {
      username: data.username,
      owner: false,
      isAdmin: data.isAdmin || false,
      id: socketId,
      avatar: data.avatar,
      status: data.status,
    });
    
    roomService.addLog(data.roomId, "user_joined", `${data.username} joined the room`, { username: data.username });
    
    // Notify all admins and owner that this request has been resolved
    const room = roomService.getRoomById(data.roomId);
    const owner = room.getOwner();
    const admins = roomService.getRoomAdmins(data.roomId);
    
    if (owner) {
      io.to(owner.id).emit(SOCKET_EVENTS.JOIN_REQUEST_RESOLVED, { socketId });
    }
    admins.forEach(admin => {
      io.to(admin.id).emit(SOCKET_EVENTS.JOIN_REQUEST_RESOLVED, { socketId });
    });
    
    io.to(data.roomId).emit(SOCKET_EVENTS.UPDATE_USERS, {
      users: roomService.getRoomUsers(data.roomId),
    });
    
    io.to(data.roomId).emit(SOCKET_EVENTS.UPDATE_LOGS, {
      logs: roomService.getRoomLogs(data.roomId),
    });
  }
};

module.exports = handleApproveJoin;
