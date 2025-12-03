const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();

// Allow all origins
app.use(cors());

// Parse JSON
app.use(express.json());

// Proper GET route
app.get("/get-connected-users", (req, res) => {
  const roomId = req.query.roomId;
  const room = db.rooms[roomId];
  const users = room
    ? Object.values(room.users)
    : [];
  res.json({ users });
});
module.exports = app;
