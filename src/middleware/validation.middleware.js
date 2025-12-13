const validateRoomId = (req, res, next) => {
  const { roomId } = req.query;
  
  if (!roomId) {
    return res.status(400).json({ error: "roomId is required" });
  }
  
  next();
};

module.exports = {
  validateRoomId,
};
