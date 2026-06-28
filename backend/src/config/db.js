const { Pool } = require('pg');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isProduction ? { rejectUnauthorized: false } : false
});

// Test connection on startup
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Database connection failed. Please ensure PostgreSQL is running and check your connection settings in backend/.env.');
    console.error('Error details:', err.message);
  } else {
    console.log('✅ Successfully connected to PostgreSQL database.');
    release();
  }
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};
