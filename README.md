### Docker

- For Development (Local, Hot-Reloading):
  `docker-compose -f docker-compose.yml -f docker-compose.dev.yml up --build`
- For Production (Deploy Simulation, Optimized)
  `docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build`

### API route map (v1)

- Products
  1. GET /api/v1/products — list (with pagination/filter/sort)
  2. POST /api/v1/products — create product (auth: seller/admin)
  3. GET /api/v1/products/:productId — detail
  4. PATCH /api/v1/products/:productId — update (auth)
  5. DELETE /api/v1/products/:productId — delete (auth)
- Cart (per user session/user)

  1. GET /api/v1/cart — get current cart
  2. POST /api/v1/cart/items — add item {productId, quantity}
  3. PATCH /api/v1/cart/items/:itemId — update quantity
  4. DELETE /api/v1/cart/items/:itemId — remove item
  5. DELETE /api/v1/cart — clear cart

- Checkout

  1. POST /api/v1/checkout — create checkout session/intent
  2. POST /api/v1/webhooks/payment — payment provider webhooks

- Orders

  1. GET /api/v1/orders — list user’s orders (auth)
  2. GET /api/v1/orders/:orderId — order detail (auth)
  3. Auth (future)
  4. POST /api/v1/auth/register
  5. POST /api/v1/auth/login
  6. POST /api/v1/auth/logout
  7. GET /api/v1/auth/me

- Users (future)
  1. GET /api/v1/users/me — profile
  2. PATCH /api/v1/users/me — update profile
  3. Admin (future, guarded)
  4. GET /api/v1/admin/users
  5. PATCH /api/v1/admin/users/:userId
  6. GET /api/v1/admin/orders

## next steps:

- Introduce src/routes/api/v1/index.ts and mount it at /api/v1.
- Split src/routes/products.ts into:
- src/routes/web/products.routes.ts (page routes)
- src/routes/api/v1/products.routes.ts (JSON API)
- Do the same for cart and orders (web vs API as needed).
- Add src/middlewares/{auth,validate,error}.ts and src/schemas/\*.
- Move DB code from route files to controllers/_ and services/_.
- Add auth and users API skeletons to prepare for login/profile.
