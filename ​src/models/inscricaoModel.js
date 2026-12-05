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

function buscarInscricoesDoEvento(eventoId) {
  return new Promise((resolve, reject) => {
    const db = abrirBanco();
    const sql = `
      SELECT id, evento_id AS eventoId, nome, email, criada_em AS criadaEm
      FROM inscricoes
      WHERE evento_id = ?
      ORDER BY id DESC
    `;
    db.all(sql, [eventoId], (err, linhas) => {
      db.close();
      if (err) return reject(err);
      resolve(linhas);
    });
  });
}

function verificarEmailNoEvento(eventoId, email) {
  return new Promise((resolve, reject) => {
    const db = abrirBanco();
    const sql = `
      SELECT id
      FROM inscricoes
      WHERE evento_id = ? AND LOWER(email) = LOWER(?)
      LIMIT 1
    `;
    db.get(sql, [eventoId, email], (err, linha) => {
      db.close();
      if (err) return reject(err);
      resolve(linha || null);
    });
  });
}

function inserirInscricao({ eventoId, nome, email, criadaEm }) {
  return new Promise((resolve, reject) => {
    const db = abrirBanco();
    const sql = `
      INSERT INTO inscricoes (evento_id, nome, email, criada_em)
      VALUES (?, ?, ?, ?)
    `;
    db.run(sql, [eventoId, nome, email, criadaEm], function aoInserir(err) {
      if (err) {
        db.close();
        return reject(err);
      }
      const novoId = this.lastID;
      db.get(
        `
          SELECT id, evento_id AS eventoId, nome, email, criada_em AS criadaEm
          FROM inscricoes
          WHERE id = ?
        `,
        [novoId],
        (getErr, linha) => {
          db.close();
          if (getErr) return reject(getErr);
          resolve(linha);
        }
      );
    });
  });
}

function apagarInscricao(id) {
  return new Promise((resolve, reject) => {
    const db = abrirBanco();
    db.run('DELETE FROM inscricoes WHERE id = ?', [id], function aoApagar(err) {
      db.close();
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
}

module.exports = {
  buscarInscricoesDoEvento,
  verificarEmailNoEvento,
  inserirInscricao,
  apagarInscricao
};
