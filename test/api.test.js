const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const path = require("node:path");
const { openDb } = require("../server/db");
const { createApp, loadSugestoes } = require("../server/app");
const { hashPassword, verifyPassword } = require("../server/auth");

const ROOT = path.resolve(__dirname, "..");
const SUG = loadSugestoes(ROOT);
const SENHA = "senha-de-teste-123";
let server, base, clock;

before(async () => {
  clock = Date.parse("2026-12-10T15:00:00Z");
  const config = {
    root: ROOT, adminUser: "admin", adminPasswordHash: hashPassword(SENHA, { N: 1024 }),
    trustProxy: false, cookieSecure: false, sessionHours: 8, tzOffset: "-03:00",
  };
  server = http.createServer(createApp({ config, db: openDb(":memory:"), now: () => clock, log: () => {} }));
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const ref = () => "r" + Math.random().toString(36).slice(2).padEnd(20, "x");
const post = (p, body, headers = {}) => fetch(base + p, {
  method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body),
});
async function login() {
  const r = await post("/api/admin/login", { usuario: "admin", senha: SENHA });
  assert.equal(r.status, 200);
  return r.headers.get("set-cookie").split(";")[0];
}

test("hash de senha confere só com a senha certa", () => {
  const h = hashPassword("abc-def-ghi-jkl", { N: 1024 });
  assert.ok(verifyPassword("abc-def-ghi-jkl", h));
  assert.ok(!verifyPassword("errada", h));
  assert.ok(!verifyPassword("abc", "lixo"));
});

test("site estático é servido e caminhos fora da lista são bloqueados", async () => {
  const home = await fetch(base + "/");
  assert.equal(home.status, 200);
  assert.match(home.headers.get("content-security-policy"), /default-src 'self'/);
  assert.equal((await fetch(base + "/js/data.js")).status, 200);
  assert.equal((await fetch(base + "/admin/")).status, 200);
  const logo = await fetch(base + "/img/logo-doistech-branca.png");
  assert.equal(logo.status, 200);
  assert.equal(logo.headers.get("content-type"), "image/png");
  for (const p of ["/package.json", "/server/app.js", "/js/../server/app.js", "/js/%2e%2e/server/app.js", "/data/pesquisa.db"]) {
    assert.equal((await fetch(base + p)).status, 404, p);
  }
});

test("registra resposta válida e é idempotente pela referência", async () => {
  const r1 = ref();
  assert.equal((await post("/api/pesquisa", { ref: r1, itens: [SUG[0], SUG[0], SUG[2]], outra: "  Mais terços  " })).status, 201);
  assert.equal((await post("/api/pesquisa", { ref: r1, itens: [SUG[1]] })).status, 201);
  const cookie = await login();
  const lista = await (await fetch(base + "/api/admin/respostas", { headers: { cookie } })).json();
  const mine = lista.respostas.filter(x => x.outra === "Mais terços");
  assert.equal(mine.length, 1);
  assert.deepEqual(mine[0].itens, [SUG[0], SUG[2]]);
});

test("rejeita respostas inválidas", async () => {
  const casos = [
    { ref: "curta", itens: [SUG[0]] },
    { ref: ref(), itens: ["opção inventada"] },
    { ref: ref(), itens: [] },
    { ref: ref(), itens: [], outra: "   " },
    { ref: ref(), itens: [SUG[0]], outra: "x".repeat(1001) },
    { ref: ref(), itens: "texto" },
  ];
  for (const c of casos) assert.equal((await post("/api/pesquisa", c)).status, 400, JSON.stringify(c).slice(0, 60));
  const semJson = await fetch(base + "/api/pesquisa", { method: "POST", body: "a=b", headers: { "Content-Type": "application/x-www-form-urlencoded" } });
  assert.equal(semJson.status, 415);
  const outroSite = await post("/api/pesquisa", { ref: ref(), itens: [SUG[0]] }, { Origin: "https://malicioso.example" });
  assert.equal(outroSite.status, 403);
});

test("avaliação aceita 1 a 5 e atualiza pela referência", async () => {
  const r1 = ref();
  assert.equal((await post("/api/avaliacao", { ref: r1, tipo: "exame", nota: 2 })).status, 201);
  assert.equal((await post("/api/avaliacao", { ref: r1, tipo: "exame", nota: 5 })).status, 201);
  assert.equal((await post("/api/avaliacao", { ref: ref(), tipo: "exame", nota: 6 })).status, 400);
  assert.equal((await post("/api/avaliacao", { ref: ref(), tipo: "outro", nota: 3 })).status, 400);
  const cookie = await login();
  const resumo = await (await fetch(base + "/api/admin/resumo", { headers: { cookie } })).json();
  const exame = resumo.avaliacoes.find(a => a.tipo === "exame");
  assert.equal(exame.n, 1);
  assert.equal(exame.media, 5);
});

test("portal exige login e recusa senha errada", async () => {
  assert.equal((await fetch(base + "/api/admin/resumo")).status, 401);
  assert.equal((await fetch(base + "/api/admin/resumo", { headers: { cookie: "sid=inventado" } })).status, 401);
  assert.equal((await post("/api/admin/login", { usuario: "admin", senha: "errada" })).status, 401);
  assert.equal((await post("/api/admin/login", { usuario: "outro", senha: SENHA })).status, 401);
  const cookie = await login();
  assert.equal((await fetch(base + "/api/admin/sessao", { headers: { cookie } })).status, 200);
  assert.equal((await post("/api/admin/logout", {}, { cookie })).status, 200);
  assert.equal((await fetch(base + "/api/admin/sessao", { headers: { cookie } })).status, 401);
});

test("resumo conta opções e filtra por data no fuso de Brasília", async () => {
  clock = Date.parse("2026-11-01T02:30:00Z"); // 31/10 às 23h30 em Brasília
  await post("/api/pesquisa", { ref: ref(), itens: [SUG[3]] });
  clock = Date.parse("2026-12-10T15:00:00Z");
  const cookie = await login();
  const get = async q => (await fetch(base + "/api/admin/resumo" + q, { headers: { cookie } })).json();
  const out = await get("?de=2026-10-31&ate=2026-10-31");
  assert.equal(out.respostas, 1);
  assert.equal(out.itens.find(i => i.item === SUG[3]).n, 1);
  assert.equal(out.itens.length, SUG.length);
  assert.equal((await get("?de=2026-11-01&ate=2026-11-01")).respostas, 0);
  assert.equal((await fetch(base + "/api/admin/resumo?de=ontem", { headers: { cookie } })).status, 400);
});

test("CSV escapa fórmulas e separadores", async () => {
  await post("/api/pesquisa", { ref: ref(), itens: [], outra: '=HYPERLINK("x");2' });
  const cookie = await login();
  const r = await fetch(base + "/api/admin/respostas.csv", { headers: { cookie } });
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-disposition"), /attachment/);
  const text = await r.text();
  assert.ok(text.includes(`"'=HYPERLINK(""x"");2"`));
  assert.ok(text.split("\r\n")[0].includes(SUG[0]));
});

test("login bloqueia após 5 tentativas erradas", async () => {
  // Servidor próprio para não afetar os outros testes
  const config = { root: ROOT, adminUser: "admin", adminPasswordHash: hashPassword(SENHA, { N: 1024 }), trustProxy: false, cookieSecure: false, sessionHours: 8, tzOffset: "-03:00" };
  const s = http.createServer(createApp({ config, db: openDb(":memory:"), log: () => {} }));
  await new Promise(r => s.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${s.address().port}/api/admin/login`;
  const tentar = senha => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ usuario: "admin", senha }) });
  for (let i = 0; i < 5; i++) assert.equal((await tentar("errada")).status, 401);
  assert.equal((await tentar(SENHA)).status, 429);
  s.close();
});
