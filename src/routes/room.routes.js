const express = require("express");
const { roomController } = require("../controllers");
const { validateRoomId } = require("../middleware");

const router = express.Router();

router.get("/get-connected-users", validateRoomId, roomController.getConnectedUsers);

module.exports = router;
