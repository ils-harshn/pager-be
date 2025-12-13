const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const deleteRoomFiles = (roomId) => {
  const db = require("../../db");
  const files = roomService.getRoomFiles(roomId);

  files.forEach((filename) => {
    db.deleteFile(filename);
  });

  // Also clean up any orphaned files when room ends
  const orphanedFiles = db.getTrackedFiles(null);
  if (orphanedFiles.length > 0) {
    orphanedFiles.forEach((filename) => {
      db.deleteFile(filename);
    });
  }
};

const handleDisconnect = (socket, io) => () => {
  const data = roomService.removeUser(socket.id);

  if (data) {
    const { roomId, username, owner, isAdmin } = data;
    const users = roomService.getRoomUsers(roomId);

    // Check if room should be ended
    let shouldEndRoom = false;

    if (users.length === 0) {
      // Room is empty, will be auto-deleted
      shouldEndRoom = false;
    } else if (owner) {
      // Moderator left - check if there are admins
      const admins = roomService.getRoomAdmins(roomId);
      if (admins.length === 0) {
        shouldEndRoom = true;
      }
    } else if (isAdmin) {
      // Admin left - check if there are any admins or owner left
      const room = roomService.getRoomById(roomId);
      const remainingOwner = room ? room.getOwner() : null;
      const admins = roomService.getRoomAdmins(roomId);

      if (!remainingOwner && admins.length === 0) {
        shouldEndRoom = true;
      }
    }

    if (shouldEndRoom) {
      // End the room - disconnect all users
      roomService.addLog(
        roomId,
        "room_ended",
        "Room ended: No moderator or admins remaining",
        {}
      );

      io.to(roomId).emit(SOCKET_EVENTS.ROOM_ENDED, {
        reason:
          "Room has been closed because all moderators and admins have left",
      });

      // Delete all room files
      deleteRoomFiles(roomId);

      // Disconnect all remaining users
      const room = roomService.getRoomById(roomId);
      if (room) {
        const remainingUsers = room.getUsers();
        remainingUsers.forEach((user) => {
          const userSocket = io.sockets.sockets.get(user.id);
          if (userSocket) {
            roomService.removeUser(user.id);
            userSocket.disconnect(true);
          }
        });
      }
    } else if (users.length > 0) {
      roomService.addLog(roomId, "user_left", `${username} left the room`, {
        username,
      });

      io.to(roomId).emit(SOCKET_EVENTS.UPDATE_LOGS, {
        logs: roomService.getRoomLogs(roomId),
      });

      socket.to(roomId).emit(SOCKET_EVENTS.UPDATE_USERS, {
        users: roomService.getRoomUsers(roomId),
      });
    }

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
