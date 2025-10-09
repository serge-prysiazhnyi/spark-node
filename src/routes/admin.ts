import express from "express";

import pool from "../db/index.js";

const router = express.Router();

router.get("/users", async (_, res) => {
  try {
    const client = await pool.connect();
    const result = await client.query("SELECT * FROM users ORDER BY id");
    client.release();

    res.send(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
});

router.get("/user/:id", async (req, res) => {
  try {
    const client = await pool.connect();
    const result = await client.query("SELECT * FROM users WHERE id = $1", [
      req.params.id,
    ]);
    client.release();

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
});

router.post("/users", async (req, res) => {
  const { name, email, password_hash } = req.body;

  if (!name || !email || !password_hash) {
    res.status(400).json({ message: "incorrect user data" });
  }

  try {
    const client = await pool.connect();
    const result = await client.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
      [name, email, password_hash]
    );
    client.release();

    res.status(201).json({ users: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
});

router.patch("/user/:id", async (req, res) => {
  const { name, email, password_hash } = req.body;
  const id = req.params.id;

  if (!name && !email && !password_hash) {
    res.status(400).json({ message: "incorrect user data" });
  }

  try {
    const client = await pool.connect();

    if (email) {
      const emailCheck = await client.query(
        "SELECT id FROM users WHERE email=$1 AND id!=$2",
        [email, id]
      );

      if (emailCheck.rows.length > 0) {
        client.release();

        res
          .send(409)
          .send({ message: "Email is already in use by another account" });
      }
    }

    // ✅ Dynamically build SET clause
    const fields: string[] = [];
    const values: string[] = [];
    let idx = 1;

    if (name) {
      fields.push(`name = $${idx++}`);
      values.push(name);
    }

    if (email) {
      fields.push(`email = $${idx++}`);
      values.push(email);
    }

    if (password_hash) {
      fields.push(`password_hash = $${idx++}`);
      values.push(password_hash);
    }

    values.push(id);

    const query = `
      UPDATE users
      SET ${fields.join(", ")}
      WHERE id = $${idx}
      RETURNING *
    `;

    const result = await client.query(query, values);

    client.release();

    res.send(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: "DB connection failed" });
  }
});

export default router;
