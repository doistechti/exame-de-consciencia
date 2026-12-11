/* Servidor HTTP: entrega o site estático, a API pública da pesquisa e a API do portal. */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const crypto = require("node:crypto");
const { verifyPassword, sameText, createSessions } = require("./auth");

const MAX_BODY = 8 * 1024;
const PAGE_SIZE = 50;
const REF_RE = /^[A-Za-z0-9_-]{16,64}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png",
  ".ico": "image/x-icon", ".webmanifest": "application/manifest+json",
};
const STATIC_PREFIXES = ["/css/", "/js/", "/img/", "/admin/"];
const CSP_SITE = "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; base-uri 'self'; form-action 'self'; object-src 'none'";
const CSP_ADMIN = CSP_SITE + "; frame-ancestors 'none'";

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

// As opções válidas da pesquisa são as mesmas que o app mostra (js/data.js)
function loadSugestoes(root) {
  const code = fs.readFileSync(path.join(root, "js", "data.js"), "utf8");
  const out = vm.runInNewContext(code + "\n;({ SUGESTOES })", {}, { timeout: 1000 });
  return Array.isArray(out.SUGESTOES) ? out.SUGESTOES.map(String) : [];
}

function rateLimiter(max, windowMs, now = Date.now) {
  const hits = new Map();
  return {
    hit(key) {
      const t = now();
      if (hits.size > 10000) for (const [k, v] of hits) if (v.reset <= t) hits.delete(k);
      let h = hits.get(key);
      if (!h || h.reset <= t) { h = { n: 0, reset: t + windowMs }; hits.set(key, h); }
      h.n += 1;
      return h.n <= max;
    },
    reset(key) { hits.delete(key); },
  };
}

function createApp({ config, db, now = Date.now, log = console.log }) {
  const sugestoes = loadSugestoes(config.root);
  const validas = new Set(sugestoes);
  const sessions = createSessions(config.sessionHours * 3600 * 1000, now);
  const publicLimit = rateLimiter(30, 60 * 1000, now);
  const loginLimit = rateLimiter(5, 15 * 60 * 1000, now);
  const tz = config.tzOffset;
  const tzMinutes = (tz[0] === "-" ? -1 : 1) * (+tz.slice(1, 3) * 60 + +tz.slice(4, 6));

  /* ---------- utilidades ---------- */
  const clientIp = req => {
    if (config.trustProxy) {
      const xff = String(req.headers["x-forwarded-for"] || "").split(",").map(s => s.trim()).filter(Boolean);
      if (xff.length) return xff[xff.length - 1];
    }
    return req.socket.remoteAddress || "";
  };
  const cookies = req => Object.fromEntries(String(req.headers.cookie || "").split(";")
    .map(c => c.trim().split("=")).filter(p => p.length === 2));
  const sessionOf = req => {
    const token = cookies(req).sid;
    const s = sessions.get(token);
    return s ? { token, ...s } : null;
  };
  const sessionCookie = (token, maxAge) =>
    `sid=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}` + (config.cookieSecure ? "; Secure" : "");

  function send(res, status, body, headers = {}) {
    const isJson = typeof body !== "string" && !Buffer.isBuffer(body);
    const data = isJson ? JSON.stringify(body) : body;
    res.writeHead(status, {
      "Content-Type": isJson ? "application/json; charset=utf-8" : "text/plain; charset=utf-8",
      "Content-Length": Buffer.byteLength(data),
      ...headers,
    });
    res.end(data);
  }

  async function readJson(req) {
    if (!/^application\/json\b/i.test(req.headers["content-type"] || "")) throw new HttpError(415, "Envie JSON.");
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_BODY) throw new HttpError(413, "Corpo grande demais.");
      chunks.push(chunk);
    }
    try { return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"); }
    catch (e) { throw new HttpError(400, "JSON inválido."); }
  }

  // Bloqueia POST vindo de outro site (além do cookie SameSite=Strict)
  function checkOrigin(req) {
    const origin = req.headers.origin;
    if (!origin) return;
    let host;
    try { host = new URL(origin).host; } catch (e) { host = ""; }
    if (host !== req.headers.host) throw new HttpError(403, "Origem não permitida.");
  }

  // "AAAA-MM-DD" no fuso configurado → intervalo [de, ate) em ISO UTC
  function period(query) {
    const de = query.get("de"), ate = query.get("ate");
    if ((de && !DATE_RE.test(de)) || (ate && !DATE_RE.test(ate))) throw new HttpError(400, "Data inválida.");
    const start = de ? Date.parse(`${de}T00:00:00${tz}`) : 0;
    const end = ate ? Date.parse(`${ate}T00:00:00${tz}`) + 86400000 : Date.parse("9999-01-01T00:00:00Z");
    if (Number.isNaN(start) || Number.isNaN(end)) throw new HttpError(400, "Data inválida.");
    return [new Date(start).toISOString(), new Date(end).toISOString()];
  }
  const localTime = iso => new Date(Date.parse(iso) + tzMinutes * 60000).toISOString().slice(0, 16).replace("T", " ");

  /* ---------- validação da API pública ---------- */
  function parseResposta(body) {
    const ref = body && body.ref;
    if (typeof ref !== "string" || !REF_RE.test(ref)) throw new HttpError(400, "Referência inválida.");
    if (!Array.isArray(body.itens) || body.itens.length > 50) throw new HttpError(400, "Itens inválidos.");
    const itens = [...new Set(body.itens)];
    if (!itens.every(i => typeof i === "string" && validas.has(i))) throw new HttpError(400, "Item desconhecido.");
    const outra = body.outra == null ? "" : body.outra;
    if (typeof outra !== "string" || outra.length > 1000) throw new HttpError(400, "Texto inválido.");
    const texto = outra.trim();
    if (!itens.length && !texto) throw new HttpError(400, "Resposta vazia.");
    return { ref, itens, outra: texto };
  }
  function parseAvaliacao(body) {
    const { ref, tipo, nota } = body || {};
    if (typeof ref !== "string" || !REF_RE.test(ref)) throw new HttpError(400, "Referência inválida.");
    if (tipo !== "exame" && tipo !== "pesquisa") throw new HttpError(400, "Tipo inválido.");
    if (!Number.isInteger(nota) || nota < 1 || nota > 5) throw new HttpError(400, "Nota inválida.");
    return { ref, tipo, nota };
  }

  /* ---------- CSV ---------- */
  // Evita que planilhas interpretem o texto livre como fórmula
  const csvCell = v => {
    let s = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  function csv(rows) {
    const head = ["id", "data", ...sugestoes, "outra sugestão"];
    const lines = [head.map(csvCell).join(";")];
    for (const r of rows) {
      const tem = new Set(r.itens);
      lines.push([r.id, localTime(r.criadoEm), ...sugestoes.map(s => (tem.has(s) ? "1" : "0")), r.outra].map(csvCell).join(";"));
    }
    return "﻿" + lines.join("\r\n") + "\r\n"; // BOM: o Excel abre os acentos corretamente
  }

  /* ---------- rotas ---------- */
  async function api(req, res, url) {
    const p = url.pathname;
    const m = req.method;
    const noStore = { "Cache-Control": "no-store" };

    if (p === "/api/saude" && m === "GET") return send(res, 200, { ok: true }, noStore);

    if ((p === "/api/pesquisa" || p === "/api/avaliacao") && m === "POST") {
      checkOrigin(req);
      if (!publicLimit.hit(clientIp(req))) throw new HttpError(429, "Muitas requisições. Tente mais tarde.");
      const body = await readJson(req);
      const agora = new Date(now()).toISOString();
      if (p === "/api/pesquisa") db.addResposta({ ...parseResposta(body), agora });
      else db.setAvaliacao({ ...parseAvaliacao(body), agora });
      return send(res, 201, { ok: true }, noStore);
    }

    if (p === "/api/admin/login" && m === "POST") {
      checkOrigin(req);
      const ip = clientIp(req);
      if (!loginLimit.hit(ip)) throw new HttpError(429, "Muitas tentativas. Aguarde 15 minutos.");
      const body = await readJson(req);
      const usuario = typeof body.usuario === "string" ? body.usuario : "";
      const senha = typeof body.senha === "string" ? body.senha : "";
      const configured = config.adminUser && config.adminPasswordHash;
      const okUser = configured && sameText(usuario, config.adminUser);
      const okPass = configured && verifyPassword(senha, config.adminPasswordHash);
      if (!okUser || !okPass) throw new HttpError(401, "Usuário ou senha incorretos.");
      loginLimit.reset(ip);
      const token = sessions.create(config.adminUser);
      return send(res, 200, { usuario: config.adminUser },
        { ...noStore, "Set-Cookie": sessionCookie(token, config.sessionHours * 3600) });
    }

    if (p.startsWith("/api/admin/")) {
      const s = sessionOf(req);
      if (p === "/api/admin/logout" && m === "POST") {
        checkOrigin(req);
        if (s) sessions.destroy(s.token);
        return send(res, 200, { ok: true }, { ...noStore, "Set-Cookie": sessionCookie("", 0) });
      }
      if (!s) throw new HttpError(401, "Faça login.");
      if (m !== "GET") throw new HttpError(405, "Método não permitido.");
      if (p === "/api/admin/sessao") return send(res, 200, { usuario: s.usuario }, noStore);
      const [de, ate] = period(url.searchParams);
      if (p === "/api/admin/resumo") {
        const r = db.resumo(de, ate);
        const counts = new Map(r.itens.map(x => [x.item, x.n]));
        const itens = sugestoes.map(item => ({ item, n: counts.get(item) || 0 }));
        for (const x of r.itens) if (!sugestoes.includes(x.item)) itens.push(x); // opções antigas
        return send(res, 200, { ...r, itens }, noStore);
      }
      if (p === "/api/admin/respostas") {
        const pagina = Math.max(1, Math.min(10000, parseInt(url.searchParams.get("pagina"), 10) || 1));
        const itens = db.respostas(de, ate, PAGE_SIZE + 1, (pagina - 1) * PAGE_SIZE);
        const respostas = itens.slice(0, PAGE_SIZE).map(r => ({ ...r, data: localTime(r.criadoEm) }));
        return send(res, 200, { pagina, temMais: itens.length > PAGE_SIZE, respostas }, noStore);
      }
      if (p === "/api/admin/respostas.csv") {
        const rows = db.respostas(de, ate, -1, 0);
        const nome = `pesquisa-${url.searchParams.get("de") || "inicio"}-a-${url.searchParams.get("ate") || "hoje"}.csv`;
        return send(res, 200, csv(rows), {
          ...noStore, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${nome}"`,
        });
      }
    }
    throw new HttpError(404, "Não encontrado.");
  }

  function serveStatic(req, res, url) {
    if (req.method !== "GET" && req.method !== "HEAD") throw new HttpError(405, "Método não permitido.");
    let p;
    try { p = decodeURIComponent(url.pathname); } catch (e) { throw new HttpError(400, "Endereço inválido."); }
    if (p === "/admin") return send(res, 301, "", { Location: "/admin/" });
    if (p === "/") p = "/index.html";
    else if (p.endsWith("/")) p += "index.html";
    const allowed = p === "/index.html" || STATIC_PREFIXES.some(pre => p.startsWith(pre));
    const file = path.resolve(config.root, "." + path.posix.normalize(p));
    if (!allowed || !file.startsWith(config.root + path.sep) || p.includes("\0")) throw new HttpError(404, "Não encontrado.");
    let data;
    try { data = fs.readFileSync(file); } catch (e) { throw new HttpError(404, "Não encontrado."); }
    const admin = p.startsWith("/admin/");
    const headers = {
      "Content-Type": TYPES[path.extname(file)] || "application/octet-stream",
      "Content-Length": data.length,
      "Cache-Control": "no-cache",
      "Content-Security-Policy": admin ? CSP_ADMIN : CSP_SITE,
    };
    if (admin) headers["X-Frame-Options"] = "DENY";
    res.writeHead(200, headers);
    res.end(req.method === "HEAD" ? undefined : data);
  }

  return async function handler(req, res) {
    const started = now();
    const id = crypto.randomUUID();
    res.setHeader("X-Request-Id", id);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "same-origin");
    let url;
    try {
      url = new URL(req.url, "http://localhost");
      if (url.pathname.startsWith("/api/")) await api(req, res, url);
      else serveStatic(req, res, url);
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      if (status === 500) log(JSON.stringify({ nivel: "erro", id, erro: err && err.stack || String(err) }));
      if (!res.headersSent) send(res, status, { erro: status === 500 ? "Erro interno. Tente novamente." : err.message });
      else res.end();
    }
    // Só método, caminho e status: nunca corpo, consulta ou IP
    log(JSON.stringify({ nivel: "info", id, metodo: req.method, caminho: url ? url.pathname : "?", status: res.statusCode, ms: now() - started }));
  };
}

module.exports = { createApp, loadSugestoes };
