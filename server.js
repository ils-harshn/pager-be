const http = require("http");
const app = require("./src/app");
const { Server: SocketServer } = require("socket.io");
const pagerSocket = require("./src/sockets/pager.socket");

const PORT = process.env.PORT || 8000;

const server = http.createServer(app);

const io = new SocketServer(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

pagerSocket(io);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
