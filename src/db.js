class Room {
  constructor(id) {
    this.id = id;
    this.users = {};
    this.logs = [];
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
}

const db = new DB();
module.exports = db;
