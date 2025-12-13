const express = require("express");
const multer = require("multer");
const path = require("path");
const { roomController } = require("../controllers");
const { validateRoomId } = require("../middleware");

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../../uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + "-" + file.originalname);
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1000 * 1024 * 1024, // 1000MB limit
  },
});

router.get("/get-connected-users", validateRoomId, roomController.getConnectedUsers);
router.post("/upload-file", upload.single("file"), roomController.uploadFile);
router.post("/cleanup-orphaned-files", roomController.cleanupOrphanedFiles);

module.exports = router;
