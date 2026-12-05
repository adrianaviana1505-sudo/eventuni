const reservaModel = require('../models/reservaModel');
const espacoModel = require('../models/espacoModel');

async function index(req, res) {
  try {
    const reservas = await reservaModel.listarReservas();
    res.json(reservas);
  } catch (err) {
    res.status(500).json({ erro: 'Falha ao listar reservas.' });
  }
}

async function store(req, res) {
  try {
    const espaco_id = Number(req.body.espaco_id);
    const solicitante = String(req.body.solicitante || '').trim();
    const matricula = String(req.body.matricula || '').trim();
    const data_uso = String(req.body.data_uso || '').trim();
    const turno = String(req.body.turno || '').trim();

    if (!Number.isInteger(espaco_id) || espaco_id < 1 || !solicitante || !matricula || !data_uso || !turno) {
      return res.status(400).json({
        erro: 'Preencha espaco, solicitante, matricula, data de uso e turno.'
      });
    }

    const espaco = await espacoModel.buscarEspacoPorId(espaco_id);
    if (!espaco) {
      return res.status(404).json({ erro: 'Espaco ou equipamento nao encontrado.' });
    }

    const reserva = await reservaModel.criarReserva({
      espaco_id,
      solicitante,
      matricula,
      data_uso,
      turno
    });
    res.status(201).json(reserva);
  } catch (err) {
    res.status(500).json({ erro: 'Falha ao registrar a reserva.' });
  }
}

async function updateStatus(req, res) {
  try {
    const id = Number(req.params.id);
    const status = String(req.body.status || '').trim();
    const permitidos = ['confirmada', 'cancelada'];

    if (!Number.isInteger(id) || id < 1 || !permitidos.includes(status)) {
      return res.status(400).json({ erro: 'ID ou status invalido.' });
    }

    const atualizada = await reservaModel.atualizarStatusReserva(id, status);
    if (!atualizada) {
      return res.status(404).json({ erro: 'Reserva nao encontrada.' });
    }
    res.json(atualizada);
  } catch (err) {
    res.status(500).json({ erro: 'Falha ao atualizar status da reserva.' });
  }
}

async function destroy(req, res) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ erro: 'ID invalido.' });
    }

    const removida = await reservaModel.excluirReserva(id);
    if (!removida) {
      return res.status(404).json({ erro: 'Reserva nao encontrada.' });
    }
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ erro: 'Falha ao excluir reserva.' });
  }
}

module.exports = {
  index,
  store,
  updateStatus,
  destroy
};
