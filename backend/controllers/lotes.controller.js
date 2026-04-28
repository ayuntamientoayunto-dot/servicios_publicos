export const getLotes = (req, res) => {
  res.json({
    message: 'Lista de lotes (placeholder)',
    data: []
  });
};

export const createLote = (req, res) => {
  const datos = req.body;

  res.json({
    message: 'Lote creado (fake)',
    data: datos
  });
};