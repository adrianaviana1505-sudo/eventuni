const eventoModel = require('../models/eventoModel');

function converterIdPositivo(entrada) {
  const texto = String(entrada || '').trim();
  if (!/^\d+$/.test(texto)) return null;
  const valor = Number(texto);
  return Number.isSafeInteger(valor) && valor > 0 ? valor : null;
}

function sanitizarEvento(corpo) {
  const titulo = String((corpo && corpo.titulo) || '').trim();
  const descricao = String((corpo && corpo.descricao) || '').trim();
  const data = String((corpo && corpo.data) || '').trim();
  const local = String((corpo && corpo.local) || '').trim();
  const vagasBruto = corpo ? corpo.vagas : undefined;
  const vagas = Number(vagasBruto);

  if (titulo.length < 3) {
    return { erro: 'O titulo precisa ter ao menos 3 caracteres.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return { erro: 'Informe uma data valida no formato AAAA-MM-DD.' };
  }
  if (!local) {
    return { erro: 'O local do evento e obrigatorio.' };
  }
  if (
    vagasBruto === undefined ||
    vagasBruto === null ||
    String(vagasBruto).trim() === '' ||
    !Number.isInteger(vagas) ||
    vagas <= 0
  ) {
    return { erro: 'Informe um numero inteiro de vagas maior que zero.' };
  }

  return {
    evento: { titulo, descricao, data, local, vagas }
  };
}

async function listar(req, res, next) {
  try {
    const lista = await eventoModel.buscarTodosEventos();
    res.status(200).json(lista);
  } catch (err) {
    next(err);
  }
}

async function detalhar(req, res, next) {
  try {
    const id = converterIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ erro: 'ID de evento invalido.' });
    }

    const evento = await eventoModel.obterEventoPorId(id);
    if (!evento) {
      return res.status(404).json({ erro: 'Evento nao encontrado.' });
    }

    res.status(200).json(evento);
  } catch (err) {
    next(err);
  }
}

async function criar(req, res, next) {
  try {
    const resultado = sanitizarEvento(req.body);
    if (resultado.erro) {
      return res.status(400).json({ erro: resultado.erro });
    }

    const criado = await eventoModel.inserirEvento(resultado.evento);
    res.status(201).json(criado);
  } catch (err) {
    next(err);
  }
}

async function atualizar(req, res, next) {
  try {
    const id = converterIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ erro: 'ID de evento invalido.' });
    }

    const atual = await eventoModel.obterEventoPorId(id);
    if (!atual) {
      return res.status(404).json({ erro: 'Evento nao encontrado.' });
    }

    const resultado = sanitizarEvento(req.body);
    if (resultado.erro) {
      return res.status(400).json({ erro: resultado.erro });
    }

    if (resultado.evento.vagas < atual.total_inscritos) {
      return res.status(409).json({
        erro: 'Vagas insuficientes para o total de participantes ja inscritos.'
      });
    }

    const atualizado = await eventoModel.substituirEvento(id, resultado.evento);
    res.status(200).json(atualizado);
  } catch (err) {
    next(err);
  }
}

async function excluir(req, res, next) {
  try {
    const id = converterIdPositivo(req.params.id);
    if (!id) {
      return res.status(400).json({ erro: 'ID de evento invalido.' });
    }

    const apagado = await eventoModel.apagarEvento(id);
    if (!apagado) {
      return res.status(404).json({ erro: 'Evento nao encontrado.' });
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  converterIdPositivo,
  listar,
  detalhar,
  criar,
  atualizar,
  excluir
};
