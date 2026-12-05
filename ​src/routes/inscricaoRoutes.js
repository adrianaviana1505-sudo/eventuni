const express = require('express');
const inscricaoController = require('../controllers/inscricaoController');

const roteador = express.Router();

roteador.delete('/:id', inscricaoController.cancelar);

module.exports = roteador;
