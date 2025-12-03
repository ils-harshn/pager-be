class Room {
  constructor(id) {
    this.id = id;
    this.users = {};
  }

  addUser(id, data) {
    this.users[id] = data;
  }

  getOwner() {
    return Object.values(this.users).find((user) => user.owner);
  }

  getIfUserExists(id) {
    return !!this.users[id];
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
      if (this.rooms[roomId]) {
        delete this.rooms[roomId].users[socketId];
        if (Object.keys(this.rooms[roomId].users).length === 0) {
          delete this.rooms[roomId];
        }
      }
    }
    delete this.connections[socketId];
  }

  get(socketId) {
    return this.connections[socketId];
  }
}

const db = new DB();
module.exports = db;
