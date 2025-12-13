const handleJoinRoom = require("./joinRoom.handler");
const handleApproveJoin = require("./approveJoin.handler");
const handleMessage = require("./message.handler");
const handleDisconnect = require("./disconnect.handler");
const handleKickUser = require("./kickUser.handler");

module.exports = {
  handleJoinRoom,
  handleApproveJoin,
  handleMessage,
  handleDisconnect,
  handleKickUser,
};
