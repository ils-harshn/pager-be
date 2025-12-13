class Room {
  constructor(id) {
    this.id = id;
    this.users = {};
    this.logs = [];
    this.files = []; // Track uploaded files for cleanup
  }

  addFile(filename) {
    this.files.push(filename);
  }

  getFiles() {
    return this.files;
  }

  addUser(id, data) {
    this.users[id] = data;
  }

  removeUser(id) {
    delete this.users[id];
  }

  getOwner() {
    return Object.values(this.users).find((user) => user.owner);
  }

  getAdmins() {
    return Object.values(this.users).filter((user) => user.isAdmin);
  }

  getUsers() {
    return Object.values(this.users);
  }

  getUserCount() {
    return Object.keys(this.users).length;
  }

  hasUser(id) {
    return !!this.users[id];
  }

  isEmpty() {
    return this.getUserCount() === 0;
  }

  addLog(type, message, data = {}) {
    this.logs.push({
      type,
      message,
      data,
      timestamp: new Date(),
    });
    // Keep only last 100 logs
    if (this.logs.length > 100) {
      this.logs.shift();
    }
  }

  getLogs() {
    return this.logs;
  }
}

class DB {
  constructor() {
    this.connections = {};
    this.rooms = {};
    this.allFiles = {}; // Track all uploaded files globally: {filename: roomId or null}
  }

  addUserWithRoomRequest(socketId, data) {
    data.id = socketId;
    data.roomRequest = true;
    this.connections[socketId] = data;
  }

  add(socketId, data) {
    data.id = socketId;
    this.connections[socketId] = data;
    const { roomId } = data;

    if (!this.rooms[roomId]) {
      this.rooms[roomId] = new Room(roomId);
      data.owner = true;
    }

    data.roomRequest = false;
    this.rooms[roomId].addUser(socketId, data);
  }

  remove(socketId) {
    const data = this.connections[socketId];

    if (data) {
      const { roomId } = data;
      const room = this.rooms[roomId];

      if (room) {
        room.removeUser(socketId);

        if (room.isEmpty()) {
          // Clean up room files when room is deleted
          const files = room.getFiles();

          files.forEach((filename) => {
            this.deleteFile(filename);
          });

          // Also clean up any orphaned files when any room is destroyed
          const orphanedFiles = this.getTrackedFiles(null);
          if (orphanedFiles.length > 0) {
            orphanedFiles.forEach((filename) => {
              this.deleteFile(filename);
            });
          }

          delete this.rooms[roomId];
        }
      }
    }

    delete this.connections[socketId];
  }

  get(socketId) {
    return this.connections[socketId];
  }

  getRoom(roomId) {
    return this.rooms[roomId];
  }

  hasRoom(roomId) {
    return !!this.rooms[roomId];
  }

  // Track a file globally
  trackFile(filename, roomId = null) {
    this.allFiles[filename] = roomId;
  }

  // Get all files for a specific room or orphaned files
  getTrackedFiles(roomId = null) {
    return Object.keys(this.allFiles).filter(
      (filename) => this.allFiles[filename] === roomId
    );
  }

  // Remove file tracking
  untrackFile(filename) {
    delete this.allFiles[filename];
  }

  // Delete a file from disk
  deleteFile(filename) {
    const fs = require("fs");
    const path = require("path");
    const filePath = path.join(__dirname, "../uploads", filename);

    fs.unlink(filePath, (err) => {
      if (err && err.code !== "ENOENT") {
        console.error(`Error deleting file ${filename}:`, err);
      } else if (!err) {
      }
    });
    this.untrackFile(filename);
  }
}

const db = new DB();
module.exports = db;
module.exports.Room = Room;
