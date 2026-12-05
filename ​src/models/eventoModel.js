const sqlite3 = require('sqlite3').verbose();
const { DB_PATH } = require('../config');

function abrirBanco() {
  const db = new sqlite3.Database(DB_PATH);
  db.serialize(() => {
    db.run('PRAGMA foreign_keys = ON');
    db.run(`
      CREATE TABLE IF NOT EXISTS eventos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titulo TEXT NOT NULL,
        descricao TEXT NOT NULL DEFAULT '',
        data TEXT NOT NULL,
        local TEXT NOT NULL,
        vagas INTEGER NOT NULL
      )
    `);
    db.run(`
      CREATE TABLE IF NOT EXISTS inscricoes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        evento_id INTEGER NOT NULL,
        nome TEXT NOT NULL,
        email TEXT NOT NULL,
        criada_em TEXT NOT NULL,
        FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE CASCADE
      )
    `);
  });
  return db;
}

const QUERY_EVENTO_BASE = `
  SELECT
    ev.id,
    ev.titulo,
    ev.descricao,
    ev.data,
    ev.local,
    ev.vagas,
    COUNT(ins.id) AS total_inscritos,
    (ev.vagas - COUNT(ins.id)) AS vagas_restantes
  FROM eventos ev
  LEFT JOIN inscricoes ins ON ins.evento_id = ev.id
`;

function buscarTodosEventos() {
  return new Promise((resolve, reject) => {
    const db = abrirBanco();
    const sql = `${QUERY_EVENTO_BASE} GROUP BY ev.id ORDER BY ev.data ASC, ev.id ASC`;
    db.all(sql, [], (err, linhas) => {
      db.close();
      if (err) return reject(err);
      resolve(linhas);
    });
  });
}

function obterEventoPorId(id) {
  return new Promise((resolve, reject) => {
    const db = abrirBanco();
    const sql = `${QUERY_EVENTO_BASE} WHERE ev.id = ? GROUP BY ev.id`;
    db.get(sql, [id], (err, linha) => {
      db.close();
      if (err) return reject(err);
      resolve(linha || null);
    });
  });
}

function inserirEvento({ titulo, descricao, data, local, vagas }) {
  return new Promise((resolve, reject) => {
    const db = abrirBanco();
    const sql = `
      INSERT INTO eventos (titulo, descricao, data, local, vagas)
      VALUES (?, ?, ?, ?, ?)
    `;
    db.run(sql, [titulo, descricao, data, local, vagas], function aoInserir(err) {
      if (err) {
        db.close();
        return reject(err);
      }
      const idCriado = this.lastID;
      db.get(`${QUERY_EVENTO_BASE} WHERE ev.id = ? GROUP BY ev.id`, [idCriado], (getErr, linha) => {
        db.close();
        if (getErr) return reject(getErr);
        resolve(linha);
      });
    });
  });
}

function substituirEvento(id, { titulo, descricao, data, local, vagas }) {
  return new Promise((resolve, reject) => {
    const db = abrirBanco();
    const sql = `
      UPDATE eventos
      SET titulo = ?, descricao = ?, data = ?, local = ?, vagas = ?
      WHERE id = ?
    `;
    db.run(sql, [titulo, descricao, data, local, vagas, id], function aoAtualizar(err) {
      if (err) {
        db.close();
        return reject(err);
      }
      if (this.changes === 0) {
        db.close();
        return resolve(null);
      }
      db.get(`${QUERY_EVENTO_BASE} WHERE ev.id = ? GROUP BY ev.id`, [id], (getErr, linha) => {
        db.close();
        if (getErr) return reject(getErr);
        resolve(linha);
      });
    });
  });
}

function apagarEvento(id) {
  return new Promise((resolve, reject) => {
    const db = abrirBanco();
    db.serialize(() => {
      db.run('DELETE FROM inscricoes WHERE evento_id = ?', [id]);
      db.run('DELETE FROM eventos WHERE id = ?', [id], function aoApagar(err) {
        db.close();
        if (err) return reject(err);
        resolve(this.changes > 0);
      });
    });
  });
}

module.exports = {
  buscarTodosEventos,
  obterEventoPorId,
  inserirEvento,
  substituirEvento,
  apagarEvento
};
