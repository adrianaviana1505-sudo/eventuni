const sqlite3 = require('sqlite3').verbose();
const { DB_PATH } = require('../config');

function openDb() {
  const db = new sqlite3.Database(DB_PATH);
  db.serialize(() => {
    db.run('PRAGMA foreign_keys = ON');
    db.run(`
      CREATE TABLE IF NOT EXISTS espacos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        categoria TEXT NOT NULL,
        capacidade INTEGER NOT NULL,
        localizacao TEXT NOT NULL
      )
    `);
    db.run(`
      CREATE TABLE IF NOT EXISTS reservas (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        espaco_id INTEGER NOT NULL,
        solicitante TEXT NOT NULL,
        matricula TEXT NOT NULL,
        data_uso TEXT NOT NULL,
        turno TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'confirmada',
        FOREIGN KEY (espaco_id) REFERENCES espacos(id) ON DELETE CASCADE
      )
    `);
  });
  return db;
}

function listarReservas() {
  return new Promise((resolve, reject) => {
    const db = openDb();
    const sql = `
      SELECT
        r.id,
        r.espaco_id,
        e.nome AS espaco_nome,
        e.categoria AS espaco_categoria,
        r.solicitante,
        r.matricula,
        r.data_uso,
        r.turno,
        r.status
      FROM reservas r
      INNER JOIN espacos e ON e.id = r.espaco_id
      ORDER BY r.id DESC
    `;
    db.all(sql, (err, rows) => {
      db.close();
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

function criarReserva({ espaco_id, solicitante, matricula, data_uso, turno }) {
  return new Promise((resolve, reject) => {
    const db = openDb();
    db.run(
      `INSERT INTO reservas (espaco_id, solicitante, matricula, data_uso, turno, status)
       VALUES (?, ?, ?, ?, ?, 'confirmada')`,
      [espaco_id, solicitante, matricula, data_uso, turno],
      function onInsert(err) {
        if (err) {
          db.close();
          return reject(err);
        }
        const idCriado = this.lastID;
        db.get(
          `SELECT r.*, e.nome AS espaco_nome, e.categoria AS espaco_categoria
           FROM reservas r
           INNER JOIN espacos e ON e.id = r.espaco_id
           WHERE r.id = ?`,
          [idCriado],
          (getErr, row) => {
            db.close();
            if (getErr) return reject(getErr);
            resolve(row);
          }
        );
      }
    );
  });
}

function atualizarStatusReserva(id, status) {
  return new Promise((resolve, reject) => {
    const db = openDb();
    db.run(
      'UPDATE reservas SET status = ? WHERE id = ?',
      [status, id],
      function onUpdate(err) {
        if (err) {
          db.close();
          return reject(err);
        }
        if (this.changes === 0) {
          db.close();
          return resolve(null);
        }
        db.get(
          `SELECT r.*, e.nome AS espaco_nome, e.categoria AS espaco_categoria
           FROM reservas r
           INNER JOIN espacos e ON e.id = r.espaco_id
           WHERE r.id = ?`,
          [id],
          (getErr, row) => {
            db.close();
            if (getErr) return reject(getErr);
            resolve(row);
          }
        );
      }
    );
  });
}

function excluirReserva(id) {
  return new Promise((resolve, reject) => {
    const db = openDb();
    db.run('DELETE FROM reservas WHERE id = ?', [id], function onDelete(err) {
      db.close();
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
}

module.exports = {
  listarReservas,
  criarReserva,
  atualizarStatusReserva,
  excluirReserva
};
