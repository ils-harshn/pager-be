const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const handleDisconnect = (socket, io) => () => {
  const data = roomService.removeUser(socket.id);
  
  if (data) {
    const { roomId, username } = data;
    const users = roomService.getRoomUsers(roomId);
    
    if (users.length > 0) {
      roomService.addLog(roomId, "user_left", `${username} left the room`, { username });
      
      io.to(roomId).emit(SOCKET_EVENTS.UPDATE_LOGS, {
        logs: roomService.getRoomLogs(roomId),
      });
    }
    
    socket.to(roomId).emit(SOCKET_EVENTS.UPDATE_USERS, {
      users: users.map((user) => ({
        username: user.username,
        id: user.id,
      })),
    });
    
    if (data.roomRequest) {
      const room = roomService.getRoomById(roomId);
      if (room) {
        const owner = room.getOwner();
        if (owner) {
          io.to(owner.id).emit(SOCKET_EVENTS.JOIN_REQUEST_CANCELLED, {
            socketId: socket.id,
          });
        }
      }
    }
  }
};

module.exports = handleDisconnect;
