const { roomService } = require("../services");

const getConnectedUsers = (req, res) => {
  const { roomId } = req.query;
  const users = roomService.getRoomUsers(roomId);
  res.json({ users });
};

const cleanupOrphanedFiles = (req, res) => {
  try {
    roomService.cleanupOrphanedFiles();
    res.json({ message: "Orphaned files cleanup initiated" });
  } catch (error) {
    console.error("Orphaned files cleanup error:", error);
    res.status(500).json({ error: "Cleanup failed" });
  }
};

const uploadFile = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { roomId } = req.query;

    if (roomId) {
      roomService.addFileToRoom(roomId, req.file.filename);
    } else {
      // Track orphaned files (files uploaded without roomId)

      roomService.trackOrphanedFile(req.file.filename);
    }

    const fileData = {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      url: `/uploads/${req.file.filename}`,
    };

    res.json({ file: fileData });
  } catch (error) {
    console.error("File upload error:", error);
    res.status(500).json({ error: "File upload failed" });
  }
};

module.exports = {
  getConnectedUsers,
  uploadFile,
  cleanupOrphanedFiles,
};
