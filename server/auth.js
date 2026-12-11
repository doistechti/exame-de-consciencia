/* Login único do portal: usuário e hash scrypt da senha vêm do ambiente.
   Sessões ficam em memória: reiniciar o serviço encerra as sessões abertas. */
const crypto = require("node:crypto");

const KEYLEN = 64;

function hashPassword(password, { N = 16384, r = 8, p = 1 } = {}) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, KEYLEN, { N, r, p });
  return ["scrypt", N, r, p, salt.toString("base64"), hash.toString("base64")].join(":");
}

function verifyPassword(password, stored) {
  const parts = String(stored || "").split(":");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, N, r, p, saltB64, hashB64] = parts;
  const expected = Buffer.from(hashB64, "base64");
  if (expected.length !== KEYLEN) return false;
  let actual;
  try {
    actual = crypto.scryptSync(String(password), Buffer.from(saltB64, "base64"), KEYLEN,
      { N: +N, r: +r, p: +p, maxmem: 256 * 1024 * 1024 });
  } catch (e) {
    return false;
  }
  return crypto.timingSafeEqual(actual, expected);
}

// Compara sem vazar o tamanho nem a posição da diferença
function sameText(a, b) {
  const h = s => crypto.createHash("sha256").update(String(s)).digest();
  return crypto.timingSafeEqual(h(a), h(b));
}

function createSessions(ttlMs, now = Date.now) {
  const map = new Map();
  const prune = () => { const t = now(); for (const [k, v] of map) if (v.exp <= t) map.delete(k); };
  return {
    create(usuario) {
      prune();
      const token = crypto.randomBytes(32).toString("base64url");
      map.set(token, { usuario, exp: now() + ttlMs });
      return token;
    },
    get(token) {
      const s = token && map.get(token);
      if (!s) return null;
      if (s.exp <= now()) { map.delete(token); return null; }
      return s;
    },
    destroy(token) { map.delete(token); },
  };
}

module.exports = { hashPassword, verifyPassword, sameText, createSessions };
