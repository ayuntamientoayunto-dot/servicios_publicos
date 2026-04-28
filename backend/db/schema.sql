-- Crear tabla tipos_toma
CREATE TABLE IF NOT EXISTS tipos_toma (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) UNIQUE NOT NULL,
  precio DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insertar tipos de toma con precios
INSERT INTO tipos_toma (nombre, precio) VALUES
('Doméstica', 150.00),
('Comercial', 300.00),
('Rústica', 100.00),
('Industrial', 500.00)
ON DUPLICATE KEY UPDATE precio=VALUES(precio);
