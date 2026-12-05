const eventoModel = require('../models/eventoModel');
const inscricaoModel = require('../models/inscricaoModel');
const { converterIdPositivo } = require('./eventoController');

function formatoEmailValido(endereco) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(endereco);
}

async function listar(req, res, next) {
  try {
    const eventoId = converterIdPositivo(req.params.id);
    if (!eventoId) {
      return res.status(400).json({ erro: 'ID de evento invalido.' });
    }

    const evento = await eventoModel.obterEventoPorId(eventoId);
    if (!evento) {
      return res.status(404).json({ erro: 'Evento nao encontrado.' });
    }

    const inscricoes = await inscricaoModel.buscarInscricoesDoEvento(eventoId);
    res.status(200).json(inscricoes);
  } catch (err) {
    next(err);
  }
}

async function inscrever(req, res, next) {
  try {
    const eventoId = converterIdPositivo(req.params.id);
    if (!eventoId) {
      return res.status(400).json({ erro: 'ID de evento invalido.' });
    }

    const nome = String((req.body && req.body.nome) || '').trim();
    const email = String((req.body && req.body.email) || '').trim();

    if (!nome) {
      return res.status(400).json({ erro: 'Informe o nome do participante.' });
    }
    if (!email || !formatoEmailValido(email)) {
      return res.status(400).json({ erro: 'Informe um e-mail valido.' });
    }

    const evento = await eventoModel.obterEventoPorId(eventoId);
    if (!evento) {
      return res.status(404).json({ erro: 'Evento nao encontrado.' });
    }

    if (evento.vagas_restantes <= 0) {
      return res.status(409).json({ erro: 'Evento lotado' });
    }

    const duplicada = await inscricaoModel.verificarEmailNoEvento(eventoId, email);
    if (duplicada) {
      return res.status(409).json({ erro: 'Participante já inscrito' });
    }

    const criada = await inscricaoModel.inserirInscricao({
      eventoId,
      nome,
      email,
      criadaEm: new Date().toISOString()
    });

    res.status(201).json(criada);
  } catch (err) {
    next(err);
  }
}

async function cancelar(req, res, next) {
  try {
    const id = converterIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ erro: 'ID de inscricao invalido.' });
    }

    const removida = await inscricaoModel.apagarInscricao(id);
    if (!removida) {
      return res.status(404).json({ erro: 'Inscricao nao encontrada.' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listar,
  inscrever,
  cancelar
};
