const express = require("express");
const cors = require("cors");
const path = require("path");
const { roomRoutes } = require("./routes");
const { errorHandler } = require("./middleware");

const app = express();

app.use(cors());
app.use(express.json());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use("/", roomRoutes);

app.use(errorHandler);

module.exports = app;
