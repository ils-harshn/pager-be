const handleJoinRoom = require("./joinRoom.handler");
const handleApproveJoin = require("./approveJoin.handler");
const handleRejectJoin = require("./rejectJoin.handler");
const handleMessage = require("./message.handler");
const handleDisconnect = require("./disconnect.handler");
const handleKickUser = require("./kickUser.handler");
const handleMakeAdmin = require("./makeAdmin.handler");
const handleRevokeAdmin = require("./revokeAdmin.handler");

module.exports = {
  handleJoinRoom,
  handleApproveJoin,
  handleRejectJoin,
  handleMessage,
  handleDisconnect,
  handleKickUser,
  handleMakeAdmin,
  handleRevokeAdmin,
};
