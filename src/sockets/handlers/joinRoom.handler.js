const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const handleJoinRoom = (socket, io) => ({ roomId, username }) => {
  const room = roomService.getRoomById(roomId);
  
  if (!room) {
    roomService.createRoom(socket.id, roomId, username);
    roomService.addLog(roomId, "room_created", `Room created by ${username}`, { username });
    socket.to(roomId).emit(SOCKET_EVENTS.UPDATE_USERS, {
      users: roomService.getRoomUsers(roomId),
    });
    socket.join(roomId);
    socket.emit(SOCKET_EVENTS.JOINED_ROOM, {
      username,
      id: socket.id,
      owner: true,
    });
    socket.emit(SOCKET_EVENTS.UPDATE_LOGS, {
      logs: roomService.getRoomLogs(roomId),
    });
  } else {
    const owner = roomService.getRoomOwner(roomId);
    if (owner) {
      io.to(owner.id).emit(SOCKET_EVENTS.JOIN_REQUEST, {
        username,
        socketId: socket.id,
        id: socket.id,
      });
      roomService.addUserWithRoomRequest(socket.id, roomId, username);
      roomService.addLog(roomId, "join_request", `${username} requested to join`, { username });
      io.to(roomId).emit(SOCKET_EVENTS.UPDATE_LOGS, {
        logs: roomService.getRoomLogs(roomId),
      });
    }
  }
};

module.exports = handleJoinRoom;
