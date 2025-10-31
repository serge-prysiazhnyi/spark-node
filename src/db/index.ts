import { Pool } from "pg";

// import { seedProducts } from "./seed.js";

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT),
  max: 20, // Pool for perf
});

async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100) UNIQUE,
        password_hash VARCHAR(255)  -- Store hashed passwords!
      );
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        description TEXT,
        price DECIMAL(10,2),
        stock INT
      );
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id),
        product_id INT REFERENCES products(id),
        quantity INT,
        total DECIMAL(10,2),
        created_at TIMESTAMP DEFAULT NOW()
      );
      -- Indexes for perf: Faster queries on email, prices, etc.
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
    `);
    console.log("DB initialized");

    // seed more products
    // seedProducts(25);
  } catch (err) {
    console.error("DB init error:", err);
  }
}

// Call on startup
initDB();

export default pool;
