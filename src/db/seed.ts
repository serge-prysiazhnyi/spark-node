import { faker } from "@faker-js/faker";

import pool from "./index.js";

const departmentsArray: string[] = [
  "Movies",
  "Industrial",
  "Health",
  "Kids",
  "Electronics",
  "Clothing",
  "Music",
  "Beauty",
  "Toys",
  "Outdoors",
  "Garden",
  "Books",
  "Jewelry",
  "Baby",
  "Tools",
  "Computers",
  "Automotive",
  "Games",
  "Grocery",
  "Shoes",
  "Sports",
  "Home",
];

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
      const categoryId = Math.floor(Math.random() * 10 + 1);

      await client.query(
        "INSERT INTO products (name, category_id, description, price, stock) VALUES ($1, $2, $3, $4, $5)",
        [name, categoryId, description, price, stock]
      );

      if (i % 50 === 0) console.log(`✓ Seeded ${i} products...`);
    }

    console.log(`✓ Completed! ${limit} products seeded!`);
  } catch (err) {
    console.error("Error:", err);
  }
};

export const seedCategories = async () => {
  const client = await pool.connect();

  try {
    for (let i = 1; i <= departmentsArray.length; i++) {
      const name = departmentsArray[i - 1] as string;
      const slug = name.toLowerCase().split(" ").join("-");
      const description = faker.lorem.sentence({ max: 5, min: 3 });
      const parent_id = null;

      await client.query(
        "INSERT INTO categories (name, slug, description, parent_id) VALUES ($1, $2, $3, $4)",
        [name, slug, description, parent_id]
      );
    }
  } catch (err) {
    console.error("Error:", err);
  }
};

export const seedDataBase = async ({
  productsLimit,
}: {
  productsLimit: number;
}) => {
  await seedCategories();
  await seedProducts(productsLimit);
};
