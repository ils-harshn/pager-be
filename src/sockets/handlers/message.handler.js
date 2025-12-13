const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const handleMessage = (socket, io) => (msg) => {
  const userData = roomService.getUserData(socket.id);
  const { roomId, username, avatar } = userData || {};
  
  if (roomId) {
    io.to(roomId).emit(SOCKET_EVENTS.MESSAGE, {
      id: socket.id,
      username,
      msg,
      at: new Date(),
      avatar,
    });
  }
};

module.exports = handleMessage;
