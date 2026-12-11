/* Inicia o servidor: node server/index.js */
const http = require("node:http");
const { loadConfig } = require("./config");
const { openDb } = require("./db");
const { createApp } = require("./app");

const config = loadConfig();
if (!config.adminUser || !config.adminPasswordHash) {
  console.warn(JSON.stringify({ nivel: "aviso", msg: "ADMIN_USER ou ADMIN_PASSWORD_HASH ausente: o portal recusará todo login." }));
}

const db = openDb(config.dbPath);
const server = http.createServer(createApp({ config, db }));
server.headersTimeout = 15000;
server.requestTimeout = 20000;

server.listen(config.port, () => {
  console.log(JSON.stringify({ nivel: "info", msg: "servidor no ar", porta: config.port }));
});

function shutdown() {
  server.close(() => { db.close(); process.exit(0); });
  setTimeout(() => process.exit(1), 5000).unref();
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
