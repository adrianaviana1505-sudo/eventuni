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
    db.get('SELECT COUNT(*) AS total FROM espacos', (err, row) => {
      if (!err && row && row.total === 0) {
        const stmt = db.prepare(
          'INSERT INTO espacos (nome, categoria, capacidade, localizacao) VALUES (?, ?, ?, ?)'
        );
        stmt.run('Sala de Estudos 04', 'Sala', 18, 'Bloco Academico - Terreo');
        stmt.run('Projetor Portatil Epson', 'Equipamento', 1, 'Almoxarifado de Midia');
        stmt.run('Laboratorio de Redes 02', 'Laboratorio', 24, 'Pavimento Superior - Sala 12');
        stmt.finalize();
      }
    });
  });
  return db;
}

function listarEspacos() {
  return new Promise((resolve, reject) => {
    const db = openDb();
    db.all('SELECT * FROM espacos ORDER BY id ASC', (err, rows) => {
      db.close();
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

function buscarEspacoPorId(id) {
  return new Promise((resolve, reject) => {
    const db = openDb();
    db.get('SELECT * FROM espacos WHERE id = ?', [id], (err, row) => {
      db.close();
      if (err) return reject(err);
      resolve(row || null);
    });
  });
}

function criarEspaco({ nome, categoria, capacidade, localizacao }) {
  return new Promise((resolve, reject) => {
    const db = openDb();
    db.run(
      'INSERT INTO espacos (nome, categoria, capacidade, localizacao) VALUES (?, ?, ?, ?)',
      [nome, categoria, capacidade, localizacao],
      function onInsert(err) {
        if (err) {
          db.close();
          return reject(err);
        }
        const novoId = this.lastID;
        db.get('SELECT * FROM espacos WHERE id = ?', [novoId], (getErr, row) => {
          db.close();
          if (getErr) return reject(getErr);
          resolve(row);
        });
      }
    );
  });
}

module.exports = {
  listarEspacos,
  buscarEspacoPorId,
  criarEspaco
};
