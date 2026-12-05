require('dotenv').config();
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.resolve(__dirname, '..', 'salalivre.sqlite');

module.exports = {
  PORT,
  DB_PATH
};
