const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const handleApproveJoin = (socket, io) => ({ socketId }) => {
  const approverData = roomService.getUserData(socket.id);
  if (!approverData) return;

  const room = roomService.getRoomById(approverData.roomId);
  if (!room) return;

  const isOwner = roomService.isUserOwner(socket.id, approverData.roomId);
  if (!isOwner) return;

  const socketOfUserToBeAdded = io.sockets.sockets.get(socketId);
  if (socketOfUserToBeAdded) {
    const data = roomService.getUserData(socketId);
    roomService.approveUserJoin(socketId, data);
    
    socketOfUserToBeAdded.join(data.roomId);
    socketOfUserToBeAdded.emit(SOCKET_EVENTS.JOINED_ROOM, {
      username: data.username,
      owner: false,
      id: socketId,
      avatar: data.avatar,
      status: data.status,
    });
    
    roomService.addLog(data.roomId, "user_joined", `${data.username} joined the room`, { username: data.username });
    
    io.to(data.roomId).emit(SOCKET_EVENTS.UPDATE_USERS, {
      users: roomService.getRoomUsers(data.roomId),
    });
    
    io.to(data.roomId).emit(SOCKET_EVENTS.UPDATE_LOGS, {
      logs: roomService.getRoomLogs(data.roomId),
    });
  }
};

module.exports = handleApproveJoin;
