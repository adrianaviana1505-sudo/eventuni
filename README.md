# EventUni

Aplicacao web para gerenciar eventos academicos e inscricoes de participantes em arquitetura MVC.

## Tecnologias

* Node.js e Express
* SQLite com chave estrangeira
* HTML5, CSS3 e JavaScript no navegador

## Como Instalar e Executar

1. Instale as dependencias:

npm install

2. Crie o arquivo `.env` a partir do `.env.example`:

cp .env.example .env

3. Inicie o servidor:

npm start

4. Abra no navegador:

http://localhost:3000

## Rotas da API

| Metodo | Rota | Descricao |
| :--- | :--- | :--- |
| `GET` | `/api/eventos` | Lista eventos com vagas restantes |
| `GET` | `/api/eventos/:id` | Consulta um evento pelo ID |
| `POST` | `/api/eventos` | Cria um novo evento |
| `PUT` | `/api/eventos/:id` | Atualiza todos os dados de um evento |
| `DELETE` | `/api/eventos/:id` | Exclui um evento e suas inscricoes |
| `GET` | `/api/eventos/:id/inscricoes` | Lista os inscritos de um evento |
| `POST` | `/api/eventos/:id/inscricoes` | Registra inscricao em um evento |
| `DELETE` | `/api/inscricoes/:id` | Cancela uma inscricao |
| `GET` | `/api/saude` | Retorna o estado do servico |

## Decisoes

A separacao em camadas MVC isola consultas SQL nos models, regras de negocio nos controllers e endpoints nas rotas. As tabelas relacionais no SQLite usam chave estrangeira e consultas parametrizadas para impedir injecao SQL. As validacoes de capacidade, e-mail repetido no mesmo evento e reducao de vagas abaixo dos inscritos sao feitas no back-end com codigos HTTP apropriados. No front-end, erros de rede ou de API aparecem em aviso na tela e os textos informados pelo usuario sao inseridos com `textContent`.
