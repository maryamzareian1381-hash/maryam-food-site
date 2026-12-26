const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

pool.connect()
  .then(client => {
    console.log('✅ اتصال به دیتابیس PostgreSQL موفق بود');
    client.release();
  })
  .catch(err => {
    console.error('❌ خطای اتصال به دیتابیس:', err.message);
  });

module.exports = { pool };