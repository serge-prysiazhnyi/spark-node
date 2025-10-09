import express from "express";

import pool from "../db/index.js";

const router = express.Router();

router.get("/", async (_, res) => {
  try {
    const client = await pool.connect();

    const result = await client.query(`SELECT * FROM orders`);

    client.release();

    return res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
});

router.get("/:id", async (req, res) => {
  const id = req.params.id;
  try {
    const client = await pool.connect();

    const result = await client.query("SELECT * FROM orders WHERE id=$1", [id]);

    if (result.rows.length === 0) {
      client.release();

      return res.status(404).json({ message: "not found" });
    }

    client.release();

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
});

// ToDO calc total
router.post("/", async (req, res) => {
  const { user_id, product_id, quantity } = req.body;

  if (!user_id || !product_id || !quantity) {
    return res.status(400).json({ message: "order validation error" });
  }

  try {
    const client = await pool.connect();

    const productResult = await await client.query(
      "SELECT price, stock FROM products WHERE id=$1",
      [product_id]
    );

    if (productResult.rows.length === 0) {
      client.release();

      return res.status(404).json({ message: "product not found" });
    }

    const product = productResult.rows[0];

    if (product.stock < quantity) {
      client.release();

      return res.status(400).json({ message: "insufficient stock" });
    }

    const total = product.price * quantity;

    const query = `
    INSERT INTO orders (user_id, product_id, quantity, total) VALUES ($1, $2, $3, $4) RETURNING *
    `;

    const resilt = await client.query(query, [
      user_id,
      product_id,
      quantity,
      total,
    ]);

    client.release();

    res.status(201).json(resilt.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
});

router.patch("/:id", async (req, res) => {
  const id = req.params.id;
  const { user_id, product_id, quantity, total } = req.body;

  if (!user_id || !product_id || !quantity || !total) {
    return res.status(400).json({ message: "order validation error" });
  }

  try {
    const client = await pool.connect();

    const checkExistence = await client.query(
      "SELECT id FROM orders WHERE id=$1",
      [id]
    );

    if (!checkExistence.rows[0]) {
      client.release();

      return res.status(404).json({ message: "not found" });
    }

    const query = `
    UPDATE users SET user_id = $1, product_id = $2, quantity = $3, total WHERE id=$4 
    RETURNING *
    `;

    const result = await client.query(query, [
      user_id,
      product_id,
      quantity,
      total,
    ]);

    client.release();

    return res;
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
});

router.delete("/:id", async (req, res) => {
  const id = req.params.id;

  try {
    const client = await pool.connect();

    const chenckExistence = await client.query(
      "SELECT id FROM orders WHERE id=$1",
      [id]
    );

    if (chenckExistence.rows.length === 0) {
      client.release();

      return res.status(404).json({ message: "not found" });
    }

    await client.query("DELETE FROM orders WHERE id=$1", [id]);

    client.release();

    return res.status(204);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
});

export default router;
