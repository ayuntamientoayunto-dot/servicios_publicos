import express from 'express';
import {
  getTiposToma,
  getTipoTomaById
} from '../controllers/tiposToma.controller.js';

const router = express.Router();

// Obtener todos los tipos de toma
router.get('/', getTiposToma);

// Obtener tipo de toma por ID
router.get('/:id', getTipoTomaById);

export default router;
