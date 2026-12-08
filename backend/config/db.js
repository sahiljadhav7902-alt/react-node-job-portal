/**
 * config/db.js — mysql2 PROMISE pool
 *
 * Using mysql2/promise allows controllers to use async/await
 * instead of nested callbacks.
 *
 * Usage in controllers:
 *   const db = require('../config/db');
 *   const [rows] = await db.query('SELECT ...', [params]);
 *   const [[row]] = await db.query('SELECT ... LIMIT 1', [id]);
 *
 * For transactions:
 *   const conn = await db.getConnection();
 *   try {
 *     await conn.beginTransaction();
 *     await conn.query(...);
 *     await conn.commit();
 *   } catch(e) {
 *     await conn.rollback();
 *     throw e;
 *   } finally {
 *     conn.release();
 *   }
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:               process.env.DB_HOST ,    
  user:               process.env.DB_USER ,    
  password:           process.env.DB_PASS ,    
  database:           process.env.DB_NAME ,   
  port:               process.env.DB_PORT ,   
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  timezone:           'Z',           // store/retrieve in UTC
  charset:            'utf8mb4',
    ssl: {
        minVersion: 'TLSv1.2'
    }
});

// quick connectivity check at startup
pool.getConnection()
  .then(conn => {
    console.log('✅ MySQL connected (pool)');
    conn.release();
  })
  .catch(err => {
    console.error('❌ MySQL connection failed:', err.message);
     process.exit(1);
  });

module.exports = pool;
