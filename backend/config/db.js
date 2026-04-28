import mysql from 'mysql2';

export const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'agua_coalcoman'
});

db.connect((err) => {
  if (err) {
    console.error('Error conexión DB:', err);
    return;
  }
  console.log('MySQL conectado');
});