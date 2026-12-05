const bannerErro = document.getElementById('banner-erro');
const formEvento = document.getElementById('form-evento');
const tituloForm = document.getElementById('titulo-form');
const idEdicao = document.getElementById('id-edicao');
const campoTitulo = document.getElementById('titulo');
const campoDescricao = document.getElementById('descricao');
const campoData = document.getElementById('data');
const campoLocal = document.getElementById('local');
const campoVagas = document.getElementById('vagas');
const btnSubmitEvento = document.getElementById('btn-submit-evento');
const btnCancelar = document.getElementById('btn-cancelar');

const formInscricao = document.getElementById('form-inscricao');
const selectEvento = document.getElementById('select-evento');
const campoNomeParticipante = document.getElementById('nome-participante');
const campoEmailParticipante = document.getElementById('email-participante');
const btnEnviarInscricao = document.getElementById('btn-enviar-inscricao');

const listaEventos = document.getElementById('lista-eventos');
const selectListaInscritos = document.getElementById('select-lista-inscritos');
const tabelaInscritos = document.getElementById('tabela-inscritos');

let catalogoEventos = [];
let idEventoSelecionado = null;

function exibirErro(texto) {
  bannerErro.textContent = texto;
  bannerErro.classList.remove('oculto');
}

function esconderErro() {
  bannerErro.textContent = '';
  bannerErro.classList.add('oculto');
}

function formatarData(iso) {
  const partes = String(iso || '').split('-');
  if (partes.length !== 3) return iso;
  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

async function chamarApi(rota, opcoes = {}) {
  let resp;
  try {
    resp = await fetch(rota, opcoes);
  } catch (e) {
    throw new Error('Falha de conexao com o servidor.');
  }

  if (resp.status === 204) return null;

  let corpo = null;
  try {
    corpo = await resp.json();
  } catch (e) {
    corpo = null;
  }

  if (!resp.ok) {
    const detalhe = corpo && corpo.erro ? corpo.erro : `Erro ${resp.status}.`;
    throw new Error(detalhe);
  }

  return corpo;
}

function limparModoEdicao() {
  idEdicao.value = '';
  formEvento.reset();
  tituloForm.textContent = 'Cadastrar Evento';
  btnSubmitEvento.textContent = 'Salvar Evento';
  btnCancelar.classList.add('oculto');
}

function preencherEdicao(evento) {
  idEdicao.value = String(evento.id);
  campoTitulo.value = evento.titulo;
  campoDescricao.value = evento.descricao || '';
  campoData.value = evento.data;
  campoLocal.value = evento.local;
  campoVagas.value = String(evento.vagas);
  tituloForm.textContent = 'Editar Evento';
  btnSubmitEvento.textContent = 'Atualizar Evento';
  btnCancelar.classList.remove('oculto');
  campoTitulo.focus();
}

function sincronizarCombos(eventos) {
  selectEvento.innerHTML = '';
  selectListaInscritos.innerHTML = '';

  if (eventos.length === 0) {
    const opt1 = document.createElement('option');
    opt1.value = '';
    opt1.textContent = 'Sem eventos disponiveis';
    selectEvento.appendChild(opt1);

    const opt2 = document.createElement('option');
    opt2.value = '';
    opt2.textContent = 'Sem eventos';
    selectListaInscritos.appendChild(opt2);

    btnEnviarInscricao.disabled = true;
    idEventoSelecionado = null;
    return;
  }

  const valido = eventos.some((ev) => ev.id === idEventoSelecionado);
  idEventoSelecionado = valido ? idEventoSelecionado : eventos[0].id;

  eventos.forEach((ev) => {
    const opA = document.createElement('option');
    opA.value = String(ev.id);
    opA.textContent = `${ev.titulo} (${ev.vagas_restantes} livres)`;
    selectEvento.appendChild(opA);

    const opB = document.createElement('option');
    opB.value = String(ev.id);
    opB.textContent = ev.titulo;
    selectListaInscritos.appendChild(opB);
  });

  selectEvento.value = String(idEventoSelecionado);
  selectListaInscritos.value = String(idEventoSelecionado);

  const atual = eventos.find((ev) => ev.id === idEventoSelecionado);
  btnEnviarInscricao.disabled = !atual || atual.vagas_restantes <= 0;
}

function desenharEventos(eventos) {
  listaEventos.innerHTML = '';

  if (eventos.length === 0) {
    const p = document.createElement('p');
    p.textContent = 'Nenhum evento cadastrado.';
    listaEventos.appendChild(p);
    return;
  }

  eventos.forEach((ev) => {
    const esgotado = ev.vagas_restantes <= 0;
    const card = document.createElement('article');
    card.className = esgotado ? 'item-evento sem-vagas' : 'item-evento';

    if (esgotado) {
      const tag = document.createElement('span');
      tag.className = 'tag-esgotado';
      tag.textContent = 'Lotado';
      card.appendChild(tag);
    }

    const tituloEl = document.createElement('h3');
    tituloEl.textContent = ev.titulo;
    card.appendChild(tituloEl);

    if (ev.descricao) {
      const descEl = document.createElement('p');
      descEl.textContent = ev.descricao;
      card.appendChild(descEl);
    }

    const dataEl = document.createElement('p');
    dataEl.className = 'info-evento';
    dataEl.textContent = `Data: ${formatarData(ev.data)}`;
    card.appendChild(dataEl);

    const localEl = document.createElement('p');
    localEl.className = 'info-evento';
    localEl.textContent = `Local: ${ev.local}`;
    card.appendChild(localEl);

    const vagasEl = document.createElement('p');
    vagasEl.className = 'info-evento';
    vagasEl.textContent = `${ev.vagas_restantes} de ${ev.vagas} vagas disponiveis`;
    card.appendChild(vagasEl);

    const acoes = document.createElement('div');
    acoes.className = 'acoes-card';

    const btnVer = document.createElement('button');
    btnVer.type = 'button';
    btnVer.className = 'btn btn-cinza';
    btnVer.textContent = 'Ver inscritos';
    btnVer.addEventListener('click', async () => {
      idEventoSelecionado = ev.id;
      sincronizarCombos(catalogoEventos);
      await buscarInscritos(ev.id);
    });
    acoes.appendChild(btnVer);

    const btnEditar = document.createElement('button');
    btnEditar.type = 'button';
    btnEditar.className = 'btn btn-azul';
    btnEditar.textContent = 'Editar';
    btnEditar.addEventListener('click', () => preencherEdicao(ev));
    acoes.appendChild(btnEditar);

    const btnExcluir = document.createElement('button');
    btnExcluir.type = 'button';
    btnExcluir.className = 'btn btn-vermelho';
    btnExcluir.textContent = 'Excluir';
    btnExcluir.addEventListener('click', async () => {
      if (!window.confirm(`Confirmar exclusao de "${ev.titulo}"?`)) return;
      try {
        esconderErro();
        await chamarApi(`/api/eventos/${ev.id}`, { method: 'DELETE' });
        if (idEventoSelecionado === ev.id) idEventoSelecionado = null;
        await recarregarTela();
      } catch (err) {
        exibirErro(err.message);
      }
    });
    acoes.appendChild(btnExcluir);

    card.appendChild(acoes);
    listaEventos.appendChild(card);
  });
}

function desenharInscritos(lista) {
  tabelaInscritos.innerHTML = '';

  if (!idEventoSelecionado) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 3;
    td.textContent = 'Nenhum evento selecionado.';
    tr.appendChild(td);
    tabelaInscritos.appendChild(tr);
    return;
  }

  if (lista.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 3;
    td.textContent = 'Sem inscritos para este evento.';
    tr.appendChild(td);
    tabelaInscritos.appendChild(tr);
    return;
  }

  lista.forEach((reg) => {
    const tr = document.createElement('tr');

    const tdNome = document.createElement('td');
    tdNome.textContent = reg.nome;
    tr.appendChild(tdNome);

    const tdEmail = document.createElement('td');
    tdEmail.textContent = reg.email;
    tr.appendChild(tdEmail);

    const tdAcao = document.createElement('td');
    const btnCancelarInsc = document.createElement('button');
    btnCancelarInsc.type = 'button';
    btnCancelarInsc.className = 'btn btn-vermelho';
    btnCancelarInsc.textContent = 'Cancelar';
    btnCancelarInsc.addEventListener('click', async () => {
      try {
        esconderErro();
        await chamarApi(`/api/inscricoes/${reg.id}`, { method: 'DELETE' });
        await recarregarTela();
      } catch (err) {
        exibirErro(err.message);
      }
    });
    tdAcao.appendChild(btnCancelarInsc);
    tr.appendChild(tdAcao);

    tabelaInscritos.appendChild(tr);
  });
}

async function buscarEventos() {
  const dados = await chamarApi('/api/eventos');
  catalogoEventos = Array.isArray(dados) ? dados : [];
  sincronizarCombos(catalogoEventos);
  desenharEventos(catalogoEventos);
}

async function buscarInscritos(eventoId) {
  if (!eventoId) {
    desenharInscritos([]);
    return;
  }
  const dados = await chamarApi(`/api/eventos/${eventoId}/inscricoes`);
  desenharInscritos(Array.isArray(dados) ? dados : []);
}

async function recarregarTela() {
  await buscarEventos();
  await buscarInscritos(idEventoSelecionado);
}

formEvento.addEventListener('submit', async (e) => {
  e.preventDefault();
  esconderErro();

  const titulo = campoTitulo.value.trim();
  const descricao = campoDescricao.value.trim();
  const data = campoData.value.trim();
  const local = campoLocal.value.trim();
  const vagas = Number(campoVagas.value);

  if (titulo.length < 3) {
    exibirErro('O titulo precisa ter ao menos 3 caracteres.');
    return;
  }
  if (!data) {
    exibirErro('A data e obrigatoria.');
    return;
  }
  if (!local) {
    exibirErro('O local e obrigatorio.');
    return;
  }
  if (!Number.isInteger(vagas) || vagas <= 0) {
    exibirErro('Vagas deve ser um numero inteiro maior que zero.');
    return;
  }

  const alvoId = idEdicao.value.trim();
  const url = alvoId ? `/api/eventos/${alvoId}` : '/api/eventos';
  const method = alvoId ? 'PUT' : 'POST';

  try {
    await chamarApi(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo, descricao, data, local, vagas })
    });
    limparModoEdicao();
    await recarregarTela();
  } catch (err) {
    exibirErro(err.message);
  }
});

btnCancelar.addEventListener('click', () => {
  esconderErro();
  limparModoEdicao();
});

formInscricao.addEventListener('submit', async (e) => {
  e.preventDefault();
  esconderErro();

  const eventoId = Number(selectEvento.value);
  const nome = campoNomeParticipante.value.trim();
  const email = campoEmailParticipante.value.trim();

  if (!Number.isInteger(eventoId) || eventoId <= 0) {
    exibirErro('Escolha um evento.');
    return;
  }
  if (!nome) {
    exibirErro('Informe o nome do participante.');
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    exibirErro('Informe um e-mail valido.');
    return;
  }

  try {
    await chamarApi(`/api/eventos/${eventoId}/inscricoes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, email })
    });
    campoNomeParticipante.value = '';
    campoEmailParticipante.value = '';
    idEventoSelecionado = eventoId;
    await recarregarTela();
  } catch (err) {
    exibirErro(err.message);
  }
});

selectEvento.addEventListener('change', async () => {
  esconderErro();
  idEventoSelecionado = Number(selectEvento.value) || null;
  selectListaInscritos.value = idEventoSelecionado ? String(idEventoSelecionado) : '';
  const ev = catalogoEventos.find((item) => item.id === idEventoSelecionado);
  btnEnviarInscricao.disabled = !ev || ev.vagas_restantes <= 0;
  await buscarInscritos(idEventoSelecionado);
});

selectListaInscritos.addEventListener('change', async () => {
  esconderErro();
  idEventoSelecionado = Number(selectListaInscritos.value) || null;
  selectEvento.value = idEventoSelecionado ? String(idEventoSelecionado) : '';
  const ev = catalogoEventos.find((item) => item.id === idEventoSelecionado);
  btnEnviarInscricao.disabled = !ev || ev.vagas_restantes <= 0;
  await buscarInscritos(idEventoSelecionado);
});

recarregarTela().catch((err) => exibirErro(err.message));
