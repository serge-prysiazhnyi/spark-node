import { Pool } from "pg";

import { seedDataBase } from "./seed.js";

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT),
  max: 20, // Pool for perf
  connectionTimeoutMillis: 10000, // 10 seconds timeout
});

// Retry connection with exponential backoff
async function waitForDB(maxRetries = 10, delay = 2000) {
  // Log connection details (without password)
  console.log("Attempting to connect to database:", {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD ? "***" : "MISSING",
  });

  for (let i = 0; i < maxRetries; i++) {
    try {
      const client = await pool.connect();
      await client.query("SELECT 1");
      client.release();
      console.log("✅ Database connection established");
      return true;
    } catch (err: any) {
      const errorMessage = err?.message || String(err);
      const errorCode = err?.code;

      console.error(
        `❌ Database connection failed (attempt ${i + 1}/${maxRetries}):`,
        errorCode || errorMessage
      );

      if (i === maxRetries - 1) {
        console.error("❌ All retry attempts exhausted. Final error:", err);
        throw err;
      }

      const waitTime = delay * Math.pow(2, i);
      console.log(`⏳ Retrying in ${waitTime}ms...`);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
}

async function initDB() {
  try {
    // Wait for database to be ready before initializing
    await waitForDB();

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100) UNIQUE,
        password_hash VARCHAR(255)  -- Store hashed passwords!
      );
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL UNIQUE,
        slug VARCHAR(100) UNIQUE,
        description TEXT,
        parent_id INT REFERENCES categories(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100),
        category_id INT REFERENCES categories(id),
        description TEXT,
        price DECIMAL(10,2),
        stock INT
      );
      CREATE TABLE IF NOT EXISTS product_categories(
        product_id INT REFERENCES products(id) ON DELETE CASCADE,
        category_id INT REFERENCES categories(id) ON DELETE CASCADE,
        PRIMARY KEY (product_id, category_id)
      );
      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id),
        status VARCHAR(50) DEFAULT 'pending', -- pending, processing, shipped, delivered, cancelled
        subtotal DECIMAL(10,2),
        tax DECIMAL(10,2) DEFAULT 0,
        shipping DECIMAL(10,2) DEFAULT 0,
        total DECIMAL(10,2),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS order_items (
        id SERIAL PRIMARY KEY,
        order_id INT REFERENCES orders(id) ON DELETE CASCADE,
        product_id INT REFERENCES products(id),
        quantity INT NOT NULL CHECK (quantity > 0),
        price DECIMAL(10, 2) NOT NULL,
        subtotal DECIMAL(10, 2) NOT NULL
      );
      CREATE TABLE IF NOT EXISTS cart_items(
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        product_id INT REFERENCES products(id) ON DELETE CASCADE,
        quantity INT NOT NULL CHECK (quantity > 0),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(user_id, product_id)
      );
      CREATE TABLE IF NOT EXISTS addresses(
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(20) NOT NULL, -- 'shipping' or 'billing'
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        street_address VARCHAR(255),
        city VARCHAR(100),
        state VARCHAR(100),
        postal_code VARCHAR(20),
        country VARCHAR(100),
        phone VARCHAR(20),
        is_default BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS payments(
        id SERIAL PRIMARY KEY,
        order_id INT REFERENCES orders(id),
        user_id INT REFERENCES users(id),
        amount DECIMAL(10, 2) NOT NULL,
        payment_method VARCHAR(50),
        payment_status VARCHAR(50) DEFAULT 'pending',
        transaction_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      -- Indexes for perf: Faster queries on email, prices, etc.
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
    `);
    console.log("DB initialized");

    const categoriesResult = await pool.query(
      "SELECT COUNT(id) from categories"
    );

    const usersResult = await pool.query("SELECT COUNT(id) FROM users");

    const categoriesCount = parseInt(categoriesResult.rows[0]?.count || "0");
    const usersCount = parseInt(usersResult.rows[0]?.count || "0");

    if (categoriesCount === 0 || usersCount === 0) {
      await seedDataBase({ productsLimit: 250 });
    }
  } catch (err) {
    console.error("DB init error:", err);
  }
}

// Call on startup
initDB();

export default pool;
