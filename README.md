# SalaLivre

Aplicacao web para cadastrar espacos e equipamentos e gerenciar reservas com Node.js, Express, SQLite e padrao MVC.

## Autora

* **Nome:** Adriana de Sousa Viana
* **Matricula:** 2024006540
* **Curso:** Sistemas de Informacao / IEG

## Funcionalidades

* Cadastro de itens com categoria, capacidade e localizacao.
* Listagem dos itens disponiveis e das reservas registradas.
* Criacao de novas reservas vinculadas a um item, informando solicitante, matricula, data de uso e turno.
* Atualizacao do status da reserva entre `confirmada` e `cancelada`, alem da exclusao de registros.

## Estrutura do Projeto (MVC)

* `src/config.js`: leitura de variaveis de ambiente e definicao da porta e do caminho do banco SQLite.
* `src/app.js`: inicializacao do servidor Express, middlewares JSON, arquivos estaticos e rotas da API.
* `src/models/espacoModel.js` e `src/models/reservaModel.js`: criacao das tabelas, chave estrangeira e operacoes SQL no SQLite.
* `src/controllers/espacoController.js` e `src/controllers/reservaController.js`: validacao de dados e tratamento de requisicoes e respostas HTTP.
* `src/routes/espacoRoutes.js` e `src/routes/reservaRoutes.js`: mapeamento dos endpoints `/api/espacos` e `/api/reservas`.
* `public/index.html`, `public/style.css` e `public/app.js`: interface web e comunicacao assincrona com o back-end.

## Como Executar

1. Instale as dependencias:

npm install

2. Crie o arquivo `.env` a partir do `.env.example` (opcional, o projeto possui valores padrao):

cp .env.example .env

3. Inicie a aplicacao:

npm start

4. Abra no navegador:

http://localhost:3000

## Rotas da API

| Metodo | Rota | Descricao |
| :--- | :--- | :--- |
| `GET` | `/api/espacos` | Lista os itens cadastrados |
| `POST` | `/api/espacos` | Cadastra um novo item |
| `GET` | `/api/reservas` | Lista as reservas com dados do item vinculado |
| `POST` | `/api/reservas` | Registra uma nova reserva |
| `PATCH` | `/api/reservas/:id/status` | Altera o status da reserva (`confirmada` ou `cancelada`) |
| `DELETE` | `/api/reservas/:id` | Remove uma reserva pelo ID |
