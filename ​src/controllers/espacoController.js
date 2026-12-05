const espacoModel = require('../models/espacoModel');

async function index(req, res) {
  try {
    const itens = await espacoModel.listarEspacos();
    res.json(itens);
  } catch (err) {
    res.status(500).json({ erro: 'Falha ao consultar espacos e equipamentos.' });
  }
}

async function store(req, res) {
  try {
    const nome = String(req.body.nome || '').trim();
    const categoria = String(req.body.categoria || '').trim();
    const capacidade = Number(req.body.capacidade);
    const localizacao = String(req.body.localizacao || '').trim();

    if (!nome || !categoria || !localizacao || !Number.isFinite(capacidade) || capacidade < 1) {
      return res.status(400).json({
        erro: 'Informe nome, categoria, localizacao e capacidade maior que zero.'
      });
    }

    const criado = await espacoModel.criarEspaco({
      nome,
      categoria,
      capacidade: Math.floor(capacidade),
      localizacao
    });
    res.status(201).json(criado);
  } catch (err) {
    res.status(500).json({ erro: 'Falha ao cadastrar o item.' });
  }
}

module.exports = {
  index,
  store
};
