import { faker } from "@faker-js/faker";

import pool from "./index.js";

export const seedProducts = async (limit: number) => {
  const client = await pool.connect();

  try {
    for (let i = 1; i <= limit; i++) {
      const name = faker.commerce.productName();
      const description = faker.commerce.productDescription();
      const price = parseFloat(
        faker.commerce.price({ min: 10, max: 200, dec: 2 })
      );
      const stock = Math.floor(Math.random() * 500 + 50);

      await client.query(
        "INSERT INTO products (name, description, price, stock) VALUES ($1, $2, $3, $4)",
        [name, description, price, stock]
      );

      if (i % 50 === 0) console.log(`✓ Seeded ${i} products...`);
    }

    console.log(`✓ Completed! ${limit} products seeded!`);
  } catch (err) {
    console.error("Error:", err);
  }
};
