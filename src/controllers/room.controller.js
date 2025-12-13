const { roomService } = require("../services");

const getConnectedUsers = (req, res) => {
  const { roomId } = req.query;
  const users = roomService.getRoomUsers(roomId);
  res.json({ users });
};

module.exports = {
  getConnectedUsers,
};
