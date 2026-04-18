const { Pool } = require('pg');

// Connecting to PostgreSQL 18 on port 5433
const pgPool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'postgres', // Using your default DB
  password: '12345678', 
  port: 5433, 
});

// Helper for PostgreSQL queries
module.exports = {
  query: (text, params) => pgPool.query(text, params),
};