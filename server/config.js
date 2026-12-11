/* Configuração lida do ambiente. Nada específico de ambiente fica no código. */
const path = require("node:path");

function loadConfig(env = process.env) {
  const production = env.NODE_ENV === "production";
  return {
    port: Number(env.PORT) || 3000,
    root: path.resolve(__dirname, ".."),
    dbPath: env.DB_PATH || path.resolve(__dirname, "..", "data", "pesquisa.db"),
    adminUser: env.ADMIN_USER || "",
    adminPasswordHash: env.ADMIN_PASSWORD_HASH || "",
    // Atrás do proxy do EasyPanel o IP real vem em X-Forwarded-For
    trustProxy: env.TRUST_PROXY === "1",
    cookieSecure: env.COOKIE_SECURE ? env.COOKIE_SECURE === "1" : production,
    sessionHours: Number(env.SESSION_HOURS) || 8,
    // Fuso usado nos filtros por data e no CSV (Brasília, sem horário de verão)
    tzOffset: /^[+-]\d{2}:\d{2}$/.test(env.TZ_OFFSET || "") ? env.TZ_OFFSET : "-03:00",
  };
}

module.exports = { loadConfig };
