/* Banco SQLite: respostas da pesquisa e avaliações em estrelas.
   Não guardamos IP nem nenhum dado que identifique quem respondeu. */
const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS respostas (
  id        INTEGER PRIMARY KEY,
  ref       TEXT NOT NULL UNIQUE,
  criado_em TEXT NOT NULL,
  itens     TEXT NOT NULL,
  outra     TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS respostas_criado_em ON respostas (criado_em);

CREATE TABLE IF NOT EXISTS avaliacoes (
  id            INTEGER PRIMARY KEY,
  ref           TEXT NOT NULL UNIQUE,
  tipo          TEXT NOT NULL CHECK (tipo IN ('exame', 'pesquisa')),
  nota          INTEGER NOT NULL CHECK (nota BETWEEN 1 AND 5),
  criado_em     TEXT NOT NULL,
  atualizado_em TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS avaliacoes_criado_em ON avaliacoes (criado_em);
`;

function openDb(file) {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);

  const st = {
    insertResposta: db.prepare(
      "INSERT INTO respostas (ref, criado_em, itens, outra) VALUES (?, ?, ?, ?) ON CONFLICT (ref) DO NOTHING"),
    upsertAvaliacao: db.prepare(
      `INSERT INTO avaliacoes (ref, tipo, nota, criado_em, atualizado_em) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (ref) DO UPDATE SET nota = excluded.nota, atualizado_em = excluded.atualizado_em
       WHERE avaliacoes.tipo = excluded.tipo`),
    countRespostas: db.prepare(
      "SELECT count(*) AS n, sum(outra <> '') AS comTexto FROM respostas WHERE criado_em >= ? AND criado_em < ?"),
    countItens: db.prepare(
      `SELECT j.value AS item, count(*) AS n FROM respostas, json_each(respostas.itens) AS j
       WHERE respostas.criado_em >= ? AND respostas.criado_em < ? GROUP BY j.value`),
    avgAvaliacoes: db.prepare(
      `SELECT tipo, count(*) AS n, avg(nota) AS media FROM avaliacoes
       WHERE criado_em >= ? AND criado_em < ? GROUP BY tipo`),
    listRespostas: db.prepare(
      `SELECT id, criado_em, itens, outra FROM respostas WHERE criado_em >= ? AND criado_em < ?
       ORDER BY criado_em DESC, id DESC LIMIT ? OFFSET ?`),
  };

  return {
    addResposta({ ref, itens, outra, agora }) {
      st.insertResposta.run(ref, agora, JSON.stringify(itens), outra);
    },
    setAvaliacao({ ref, tipo, nota, agora }) {
      st.upsertAvaliacao.run(ref, tipo, nota, agora, agora);
    },
    resumo(de, ate) {
      const r = st.countRespostas.get(de, ate);
      return {
        respostas: r.n,
        comTexto: r.comTexto || 0,
        itens: st.countItens.all(de, ate).map(x => ({ item: x.item, n: x.n })),
        avaliacoes: st.avgAvaliacoes.all(de, ate).map(x => ({ tipo: x.tipo, n: x.n, media: x.media })),
      };
    },
    respostas(de, ate, limit, offset) {
      return st.listRespostas.all(de, ate, limit, offset).map(x => ({
        id: x.id, criadoEm: x.criado_em, itens: JSON.parse(x.itens), outra: x.outra,
      }));
    },
    close() { db.close(); },
  };
}

module.exports = { openDb };
