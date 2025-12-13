const { SOCKET_EVENTS } = require("../../constants");
const { roomService } = require("../../services");

const handleMessage = (socket, io) => (data) => {
  const userData = roomService.getUserData(socket.id);
  const { roomId, username, avatar } = userData || {};
  
  if (roomId) {
    // Support both old format (string) and new format (object with msg and optional files)
    const messageData = typeof data === 'string' ? { msg: data } : data;
    
    io.to(roomId).emit(SOCKET_EVENTS.MESSAGE, {
      id: socket.id,
      username,
      msg: messageData.msg || "",
      files: messageData.files || [],
      at: new Date(),
      avatar,
    });
  }
};

module.exports = handleMessage;
