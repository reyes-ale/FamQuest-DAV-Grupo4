const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Comprobar conexión con PostgreSQL
pool.on('connect', () => {
  console.log('Conexión con PostgreSQL establecida');
});

pool.on('error', (error) => {
  console.error('Error inesperado en PostgreSQL:', error);
});

module.exports = pool;
