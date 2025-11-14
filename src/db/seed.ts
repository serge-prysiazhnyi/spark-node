import { faker } from "@faker-js/faker";

import bcrypt from "bcrypt";

import pool from "./index.js";

import { getRandomNumber } from "../utils/getRandomNum/getRandomNum.js";

const SALT_ROUNDS = 10;
const USERS_LIMIT = 20;
const ORDERS_LIMIT = 10;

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
      const categoryId = getRandomNumber({
        min: 1,
        max: departmentsArray.length - 1,
      });

      await client.query(
        "INSERT INTO products (name, category_id, description, price, stock) VALUES ($1, $2, $3, $4, $5)",
        [name, categoryId, description, price, stock]
      );

      if (i % 50 === 0) console.log(`✓ Seeded ${i} products...`);
    }

    console.log(`✓ Completed! ${limit} products seeded!`);
  } catch (err) {
    console.error("Error:", err);
  } finally {
    client.release();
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
  } finally {
    client.release();
  }
};

export const seedUsers = async (usersLimit: number) => {
  const client = await pool.connect();

  try {
    const defaultPassword = "password123";
    const defaultPasswordHash = await bcrypt.hash(defaultPassword, SALT_ROUNDS);

    for (let i = 1; i <= usersLimit; i++) {
      const name = faker.person.fullName();
      const email = faker.internet.email();

      const query = `
        INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
      `;

      await client.query(query, [name, email, defaultPasswordHash]);

      if (i % 10 === 0) console.log(`✓ Seeded ${i} users...`);
    }

    console.log(
      `✓ Completed! ${usersLimit} users seeded! (All users have password: "${defaultPassword}")`
    );
  } catch (err) {
    console.error("Error:", err);
  } finally {
    client.release();
  }
};

export const seedOrders = async (
  ordersLimit: number,
  productsLimit: number,
  usersLimit: number
) => {
  const client = await pool.connect();

  try {
    for (let orderIndex = 1; orderIndex <= ordersLimit; orderIndex++) {
      const itemsNumber = getRandomNumber({ min: 1, max: 10 });
      let orderSubtotal = 0;

      // First, create the order and get its ID
      const userId = getRandomNumber({ min: 1, max: usersLimit });
      const orderResult = await client.query(
        "INSERT INTO orders (user_id, subtotal, total) VALUES ($1, $2, $3) RETURNING id",
        [userId, 0, 0] // We'll update these after calculating items
      );

      const orderId = orderResult.rows[0].id;

      // Now create order items for this order
      for (let orderItemIndex = 1; orderItemIndex <= itemsNumber; orderItemIndex++) {
        const productId = getRandomNumber({ min: 1, max: productsLimit });
        const priceResult = await client.query(
          "SELECT price FROM products WHERE id = $1",
          [productId]
        );

        // Check if product exists
        if (!priceResult.rows[0]) {
          console.warn(`Product with id ${productId} not found, skipping...`);
          continue;
        }

        const price = parseFloat(priceResult.rows[0].price);
        const quantity = getRandomNumber({ min: 1, max: 20 });
        const subtotal = price * quantity;

        await client.query(
          "INSERT INTO order_items (order_id, product_id, quantity, price, subtotal) VALUES ($1, $2, $3, $4, $5)",
          [orderId, productId, quantity, price, subtotal]
        );

        orderSubtotal += subtotal;
      }

      // Update the order with the calculated totals
      await client.query(
        "UPDATE orders SET subtotal = $1, total = $2 WHERE id = $3",
        [orderSubtotal, orderSubtotal, orderId]
      );

      if (orderIndex % 5 === 0) console.log(`✓ Seeded ${orderIndex} orders...`);
    }

    console.log(`✓ Completed! ${ordersLimit} orders seeded!`);
  } catch (err) {
    console.error("Error seeding orders:", err);
  } finally {
    client.release();
  }
};

export const seedDataBase = async ({
  productsLimit,
  usersLimit = USERS_LIMIT,
  ordersLimit = ORDERS_LIMIT,
}: {
  productsLimit: number;
  usersLimit?: number;
  ordersLimit?: number;
}) => {
  await seedCategories();
  await seedUsers(usersLimit);
  await seedProducts(productsLimit);
  await seedOrders(ordersLimit, productsLimit, usersLimit);
};
