require('dotenv').config();
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.resolve(__dirname, '..', 'eventuni.sqlite');

const pastaBanco = path.dirname(DB_PATH);
if (!fs.existsSync(pastaBanco)) {
  fs.mkdirSync(pastaBanco, { recursive: true });
}

module.exports = {
  PORT,
  NODE_ENV,
  DB_PATH
};
