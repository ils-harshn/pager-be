const db = require("../db");

module.exports = function (io) {
  io.on("connection", (socket) => {
    socket.on("joinRoom", ({ roomId, username }) => {
      if (!db.rooms[roomId]) {
        db.add(socket.id, { roomId, username });
        socket.to(roomId).emit("updateUsers", {
          users: Object.values(db.rooms[roomId].users),
        });
        socket.join(roomId);
        socket.emit("joinedRoom", { username, id: socket.id, owner: true });
      } else {
        const owner = db.rooms[roomId].getOwner();
        if (owner) {
          io.to(owner.id).emit("joinrequest", {
            username,
            socketId: socket.id,
            id: socket.id,
          });
          db.addUserWithRoomRequest(socket.id, { roomId, username });
        }
      }
    });

    socket.on("approveJoin", ({ socketId }) => {
      // also check the user approving is the owner
      const approverData = db.get(socket.id);
      if (!approverData) return;
      const room = db.rooms[approverData.roomId];
      if (!room) return;
      const owner = room.getOwner();
      if (!owner || owner.id !== socket.id) return;

      const socketOfUserToBeAdded = io.sockets.sockets.get(socketId);
      if (socketOfUserToBeAdded) {
        const data = db.get(socketId);
        db.add(socketId, data);
        socketOfUserToBeAdded.join(data.roomId);
        socketOfUserToBeAdded.emit("joinedRoom", {
          username: data.username,
          owner: false,
          id: socketId,
        });
        io.to(data.roomId).emit("updateUsers", {
          users: Object.values(db.rooms[data.roomId].users),
        });
      }
    });

    socket.on("message", (msg) => {
      const { roomId, username } = db.get(socket.id) || {};
      if (roomId) {
        io.to(roomId).emit("message", { id: socket.id, username, msg, at: new Date() } );
      }
    });

    socket.on("disconnect", () => {
      const data = db.get(socket.id);
      db.remove(socket.id);
      if (data) {
        const { roomId } = data;
        socket.to(roomId).emit("updateUsers", {
          users: Object.values(db?.rooms[roomId]?.users || []).map((user) => ({
            username: user.username,
            id: user.id,
          })),
        });
      }
      if (data?.roomRequest) {
        // send event to owner that request is cancelled
        const room = db.rooms[data.roomId];
        if (room) {
          const owner = room.getOwner();
          if (owner) {
            io.to(owner.id).emit("joinrequestcancelled", {
              socketId: socket.id,
            });
          }
        }
      }
    });
  });
};
