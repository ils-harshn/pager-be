const http = require("http");
const app = require("./src/app");
const { Server: SocketServer } = require("socket.io");
const pagerSocket = require("./src/sockets/pager.socket");
const { CONFIG } = require("./src/constants");

const PORT = process.env.PORT || CONFIG.DEFAULT_PORT;

const server = http.createServer(app);

const io = new SocketServer(server, {
  cors: {
    origin: CONFIG.CORS_ORIGIN,
    methods: CONFIG.CORS_METHODS,
  },
});

pagerSocket(io);

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
