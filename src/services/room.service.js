const db = require("../db");

class RoomService {
  createRoom(socketId, roomId, username) {
    db.add(socketId, { roomId, username });
    return db.rooms[roomId];
  }

  addUserWithRoomRequest(socketId, roomId, username) {
    db.addUserWithRoomRequest(socketId, { roomId, username });
  }

  approveUserJoin(socketId, data) {
    db.add(socketId, data);
    return db.rooms[data.roomId];
  }

  removeUser(socketId) {
    const userData = db.get(socketId);
    db.remove(socketId);
    return userData;
  }

  getRoomById(roomId) {
    return db.rooms[roomId];
  }

  getRoomUsers(roomId) {
    const room = db.rooms[roomId];
    return room ? Object.values(room.users) : [];
  }

  getRoomOwner(roomId) {
    const room = db.rooms[roomId];
    return room ? room.getOwner() : null;
  }

  getUserData(socketId) {
    return db.get(socketId);
  }

  isUserOwner(socketId, roomId) {
    const userData = db.get(socketId);
    if (!userData) return false;
    
    const room = db.rooms[roomId];
    if (!room) return false;
    
    const owner = room.getOwner();
    return owner && owner.id === socketId;
  }

  addLog(roomId, type, message, data = {}) {
    const room = db.rooms[roomId];
    if (room) {
      room.addLog(type, message, data);
    }
  }

  getRoomLogs(roomId) {
    const room = db.rooms[roomId];
    return room ? room.getLogs() : [];
  }
}

module.exports = new RoomService();
