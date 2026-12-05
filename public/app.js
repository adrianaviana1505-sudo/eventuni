const formEspaco = document.getElementById('form-espaco');
const formReserva = document.getElementById('form-reserva');
const selectEspaco = document.getElementById('select-espaco');
const listaEspacos = document.getElementById('lista-espacos');
const corpoReservas = document.getElementById('corpo-reservas');

async function carregarEspacos() {
  const resp = await fetch('/api/espacos');
  const itens = await resp.json();

  selectEspaco.innerHTML = '';
  listaEspacos.innerHTML = '';

  itens.forEach((item) => {
    const opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = `${item.nome} (${item.categoria})`;
    selectEspaco.appendChild(opt);

    const card = document.createElement('div');
    card.className = 'cartao';
    card.innerHTML = `
      <strong>${item.nome}</strong>
      <span>Categoria: ${item.categoria}</span>
      <span>Capacidade: ${item.capacidade}</span>
      <span>Local: ${item.localizacao}</span>
    `;
    listaEspacos.appendChild(card);
  });
}

async function carregarReservas() {
  const resp = await fetch('/api/reservas');
  const reservas = await resp.json();
  corpoReservas.innerHTML = '';

  reservas.forEach((res) => {
    const tr = document.createElement('tr');
    const proximoStatus = res.status === 'confirmada' ? 'cancelada' : 'confirmada';
    tr.innerHTML = `
      <td>${res.espaco_nome}</td>
      <td>${res.solicitante}</td>
      <td>${res.matricula}</td>
      <td>${res.data_uso}</td>
      <td>${res.turno}</td>
      <td>${res.status}</td>
      <td>
        <button class="acao-btn btn-alternar" onclick="alterarStatus(${res.id}, '${proximoStatus}')">
          Marcar ${proximoStatus}
        </button>
        <button class="acao-btn btn-excluir" onclick="removerReserva(${res.id})">
          Excluir
        </button>
      </td>
    `;
    corpoReservas.appendChild(tr);
  });
}

async function alterarStatus(id, status) {
  await fetch(`/api/reservas/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  await carregarReservas();
}

async function removerReserva(id) {
  await fetch(`/api/reservas/${id}`, { method: 'DELETE' });
  await carregarReservas();
}

formEspaco.addEventListener('submit', async (event) => {
  event.preventDefault();
  const dados = Object.fromEntries(new FormData(formEspaco).entries());
  const resp = await fetch('/api/espacos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });
  if (resp.ok) {
    formEspaco.reset();
    await carregarEspacos();
  }
});

formReserva.addEventListener('submit', async (event) => {
  event.preventDefault();
  const dados = Object.fromEntries(new FormData(formReserva).entries());
  const resp = await fetch('/api/reservas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });
  if (resp.ok) {
    formReserva.reset();
    formReserva.solicitante.value = 'Adriana de Sousa Viana';
    formReserva.matricula.value = '2024006540';
    await carregarReservas();
  }
});

carregarEspacos().then(carregarReservas);
