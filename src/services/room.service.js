const db = require("../db");

class RoomService {
  createRoom(socketId, roomId, userData) {
    db.add(socketId, userData);
    return db.rooms[roomId];
  }

  addUserWithRoomRequest(socketId, roomId, userData) {
    db.addUserWithRoomRequest(socketId, userData);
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

  isUserOwnerOrAdmin(socketId, roomId) {
    const userData = db.get(socketId);
    if (!userData) return false;

    const room = db.rooms[roomId];
    if (!room) return false;

    const owner = room.getOwner();
    if (owner && owner.id === socketId) return true;

    return userData.isAdmin === true;
  }

  makeUserAdmin(socketId) {
    const userData = db.get(socketId);
    if (userData) {
      userData.isAdmin = true;
      const room = db.rooms[userData.roomId];
      if (room && room.users[socketId]) {
        room.users[socketId].isAdmin = true;
      }
    }
  }

  revokeUserAdmin(socketId) {
    const userData = db.get(socketId);
    if (userData) {
      userData.isAdmin = false;
      const room = db.rooms[userData.roomId];
      if (room && room.users[socketId]) {
        room.users[socketId].isAdmin = false;
      }
    }
  }

  getRoomAdmins(roomId) {
    const room = db.rooms[roomId];
    return room ? room.getAdmins() : [];
  }

  addLog(roomId, type, message, data = {}) {
    const room = db.rooms[roomId];
    if (room) {
      room.addLog(type, message, data);
    }
  }

  addFileToRoom(roomId, filename) {
    const room = db.rooms[roomId];
    if (room) {
      room.addFile(filename);
      db.trackFile(filename, roomId);
    } else {
      db.trackFile(filename, null);
    }
  }

  trackOrphanedFile(filename) {
    db.trackFile(filename, null);
  }

  cleanupOrphanedFiles() {
    const orphanedFiles = db.getTrackedFiles(null);

    orphanedFiles.forEach((filename) => {
      db.deleteFile(filename);
    });
  }

  getRoomFiles(roomId) {
    const room = db.rooms[roomId];
    const files = room ? room.getFiles() : [];

    return files;
  }

  getRoomLogs(roomId) {
    const room = db.rooms[roomId];
    return room ? room.getLogs() : [];
  }

  isUsernameInRoom(roomId, username) {
    const room = db.rooms[roomId];
    if (!room) return false;
    
    const users = room.getUsers();
    return users.some(user => user.username.toLowerCase() === username.toLowerCase());
  }
}

module.exports = new RoomService();
