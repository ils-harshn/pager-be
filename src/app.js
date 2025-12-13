const express = require("express");
const cors = require("cors");
const { roomRoutes } = require("./routes");
const { errorHandler } = require("./middleware");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/", roomRoutes);

app.use(errorHandler);

module.exports = app;
