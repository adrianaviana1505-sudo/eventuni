const express = require('express');
const eventoController = require('../controllers/eventoController');
const inscricaoController = require('../controllers/inscricaoController');

const roteador = express.Router();

roteador.get('/', eventoController.listar);
roteador.get('/:id', eventoController.detalhar);
roteador.post('/', eventoController.criar);
roteador.put('/:id', eventoController.atualizar);
roteador.delete('/:id', eventoController.excluir);

roteador.get('/:id/inscricoes', inscricaoController.listar);
roteador.post('/:id/inscricoes', inscricaoController.inscrever);

module.exports = roteador;
