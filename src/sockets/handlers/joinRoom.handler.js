const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const handleJoinRoom = (socket, io) => ({ roomId, username }) => {
  const room = roomService.getRoomById(roomId);
  
  if (!room) {
    roomService.createRoom(socket.id, roomId, username);
    socket.to(roomId).emit(SOCKET_EVENTS.UPDATE_USERS, {
      users: roomService.getRoomUsers(roomId),
    });
    socket.join(roomId);
    socket.emit(SOCKET_EVENTS.JOINED_ROOM, {
      username,
      id: socket.id,
      owner: true,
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
    }
  }
};

module.exports = handleJoinRoom;
