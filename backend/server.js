import express from 'express';
import cors from 'cors';
import lotesRoutes from './routes/lotes.routes.js';
import tiposTomaRoutes from './routes/tiposToma.routes.js';

const app = express();

app.use(cors());
app.use(express.json());

// rutas
app.use('/api/lotes', lotesRoutes);
app.use('/api/tipos-toma', tiposTomaRoutes);

// test
app.get('/', (req, res) => {
  res.send('API funcionando 🚀');
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});