import { db } from '../config/db.js';

/**
 * Obtener todos los tipos de toma disponibles
 * GET /api/tipos-toma
 */
export const getTiposToma = (req, res) => {
  const query = 'SELECT id, nombre, precio FROM tipos_toma ORDER BY nombre';

  db.query(query, (err, results) => {
    if (err) {
      console.error('Error al obtener tipos de toma:', err);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener tipos de toma',
        error: err.message
      });
    }

    res.json({
      success: true,
      message: 'Tipos de toma obtenidos exitosamente',
      data: results
    });
  });
};

/**
 * Obtener un tipo de toma específico por ID
 * GET /api/tipos-toma/:id
 */
export const getTipoTomaById = (req, res) => {
  const { id } = req.params;
  const query = 'SELECT id, nombre, precio FROM tipos_toma WHERE id = ?';

  db.query(query, [id], (err, results) => {
    if (err) {
      console.error('Error al obtener tipo de toma:', err);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener tipo de toma',
        error: err.message
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Tipo de toma no encontrado'
      });
    }

    res.json({
      success: true,
      message: 'Tipo de toma obtenido',
      data: results[0]
    });
  });
};
