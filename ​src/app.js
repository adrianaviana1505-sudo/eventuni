const express = require('express');
const path = require('path');
const { PORT } = require('./config');
const espacoRoutes = require('./routes/espacoRoutes');
const reservaRoutes = require('./routes/reservaRoutes');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/espacos', espacoRoutes);
app.use('/api/reservas', reservaRoutes);

app.listen(PORT, () => {
  console.log(`SalaLivre rodando em http://localhost:${PORT}`);
});
