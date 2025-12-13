const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const handleJoinRoom = (socket, io) => ({ roomId, username, avatar, status }) => {
  const room = roomService.getRoomById(roomId);
  
  const userData = { 
    roomId, 
    username,
    avatar: avatar || { color: "#3b82f6", emoji: "😀" },
    status: status || ""
  };
  
  // Check if username already exists in the room
  if (room && roomService.isUsernameInRoom(roomId, username)) {
    socket.emit(SOCKET_EVENTS.USERNAME_TAKEN, {
      message: "Username is already taken in this room"
    });
    return;
  }
  
  if (!room) {
    roomService.createRoom(socket.id, roomId, userData);
    roomService.addLog(roomId, "room_created", `Room created by ${username}`, { username });
    socket.to(roomId).emit(SOCKET_EVENTS.UPDATE_USERS, {
      users: roomService.getRoomUsers(roomId),
    });
    socket.join(roomId);
    socket.emit(SOCKET_EVENTS.JOINED_ROOM, {
      username,
      id: socket.id,
      owner: true,
      avatar: userData.avatar,
      status: userData.status,
    });
    socket.emit(SOCKET_EVENTS.UPDATE_LOGS, {
      logs: roomService.getRoomLogs(roomId),
    });
  } else {
    const owner = roomService.getRoomOwner(roomId);
    const admins = roomService.getRoomAdmins(roomId);
    
    if (owner || admins.length > 0) {
      const joinRequestData = {
        username,
        socketId: socket.id,
        id: socket.id,
        avatar: userData.avatar,
      };
      
      // Send to owner if exists
      if (owner) {
        io.to(owner.id).emit(SOCKET_EVENTS.JOIN_REQUEST, joinRequestData);
      }
      
      // Send to all admins
      admins.forEach(admin => {
        io.to(admin.id).emit(SOCKET_EVENTS.JOIN_REQUEST, joinRequestData);
      });
      
      roomService.addUserWithRoomRequest(socket.id, roomId, userData);
      roomService.addLog(roomId, "join_request", `${username} requested to join`, { username });
      io.to(roomId).emit(SOCKET_EVENTS.UPDATE_LOGS, {
        logs: roomService.getRoomLogs(roomId),
      });
    }
  }
};

module.exports = handleJoinRoom;
