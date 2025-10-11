# 🧩 MVC Cheat Sheet — Model / View / Controller Responsibilities

## 🧱 MODEL — “Data & Domain Layer”

### Main responsibility

Represents and manages the **data**, **business rules**, and **persistence logic** of the application.
It defines **what your app is about** — users, products, orders, etc.

### ✅ **Model SHOULD**:

1. Define data structure and schema
   - Tables, fields, validation rules, relationships.
   - Example: `User` has `id`, `email`, `password`, `createdAt`.
2. Handle database operations
   - CRUD (Create, Read, Update, Delete) operations.
   - Queries, joins, aggregations, transactions.
3. Contain domain logic (if simple)
   - Basic business rules directly related to a single entity.
   - Example: auto-hash password before saving a user.
4. Manage relationships
   - e.g., `User` ↔ `Order` associations.
5. Define computed properties or virtual fields
   - e.g., `user.fullName = user.firstName + ' ' + user.lastName`.
6. Perform data-level validation
   - Required fields, data types, unique constraints.
7. Map database results to application objects
   - ORM or query builder (like Sequelize, Prisma, TypeORM, Mongoose).
8. Handle transactions (optionally)
   - Start, commit, rollback DB transactions when needed.

### 🚫 **Model SHOULD NOT**:

- Handle HTTP requests or responses.
- Know about sessions, cookies, or the web layer.
- Contain presentation logic (no formatting of output).
- Contain cross-entity orchestration (that belongs to the Service Layer if you have one).
- Contain API error handling (belongs in Controller).

💡 Model keywords

> Schema · ORM · Persistence · Transactions · Validation · Relationships · Queries · Data Access Layer (DAL)

## 🎮 CONTROLLER — “Request/Response Orchestrator”

### Main responsibility

Acts as the entry point for incoming requests.
It interprets user input (HTTP, API calls), coordinates with the model (and services), and sends back responses.

### ✅ **Controller SHOULD**:

1. Handle incoming HTTP requests
   - Receive request data (params, body, headers, query).
   - Route actions to the correct method.
2. Call business logic (service or model)
   - Delegate heavy work to services or models.
   - Keep controllers thin (1–3 lines ideally).
3. Validate request input
   - Basic request-level validation (e.g., missing fields, invalid formats).
4. Handle authentication and authorization (integration)
   - Extract user from JWT/session.
   - Pass user context to services.
5. Handle response formatting
   - Send JSON/HTML responses.
   - Set proper HTTP status codes.
6. Handle API errors gracefully
   - Try/catch exceptions.
   - Map domain errors to user-friendly messages.
7. Trigger view rendering or API responses
   - In web apps: render templates (views).
   - In APIs: send JSON or XML.
8. Handle request lifecycle
   - Logging, tracing, request timing, metrics.

### 🚫 **Controller SHOULD NOT**:

- Contain business rules (e.g., “user must be 18+”).
- Directly query or manipulate the database.
- Contain complex data transformations or calculations.
- Manage transactions.
- Contain reusable business logic (that belongs in services).

💡 Controller keywords

> Routing · Request Handling · Validation · Response · HTTP Status · Authentication · Error Handling · Delegation

## 🪟 VIEW — “Presentation Layer”

### Main responsibility

Responsible for **presenting** the data to the client in the appropriate format (HTML, JSON, XML, etc.).

In **traditional MVC** (server-rendered) apps → HTML templates.
In **modern APIs** → the JSON response is the "view".

### ✅ View SHOULD:

1. Display data provided by the controller
   - Format and render it as HTML, JSON, XML, etc.
2. Handle presentation logic only
   - Example: date formatting, number formatting, localization.
3. Be template-driven or serializer-driven
   - HTML templates (EJS, Handlebars, Pug) or JSON serializers.
4. Keep logic minimal
   - Use conditional display (`if user.isAdmin`) or loops to render lists.
5. Be reusable and modular
   - Reusable templates, partials, or components.

### 🚫 View SHOULD NOT:

- Contain business logic (e.g., “discount applies if > $100”).
- Access the database directly.
- Handle HTTP or routing.
- Validate data (that’s model/controller responsibility).

💡 View keywords

> Templates · Rendering · Formatting · Presentation · JSON Serialization · Response Output

### ⚙️ Bonus: Where the Service Layer fits (optional but common)

```
Controller → Service → Model → Database
           ↘
            View
```

| Layer          | Focus                                      |
| -------------- | ------------------------------------------ |
| **Controller** | Request handling & orchestration           |
| **Service**    | Business logic, domain rules, transactions |
| **Model**      | Data access & persistence                  |
| **View**       | Output formatting (JSON/HTML)              |

## 📄 Full MVC Responsibility Summary Table

| Layer          | Responsibilities                                                                                                                               | Should NOT Do                                                                             |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| **Model**      | - Define schema & data structure<br>- Handle CRUD operations<br>- Validate data at DB level<br>- Manage relationships<br>- Handle transactions | - Handle requests<br>- Format responses<br>- Contain cross-entity business rules          |
| **Controller** | - Handle routes & requests<br>- Validate input<br>- Authenticate/authorize<br>- Call services/models<br>- Return HTTP responses                | - Query database directly<br>- Contain business logic<br>- Handle presentation formatting |
| **View**       | - Format and display data<br>- Render templates or JSON<br>- Handle UI presentation logic                                                      | - Access DB<br>- Contain business or routing logic<br>- Handle HTTP directly              |

### 💬 Example Flow (in words)

- User sends HTTP request → hits Controller.
- Controller validates input, authenticates user, calls Service/Model.
- Model interacts with the database to fetch or modify data.
- The result is passed back to the Controller.
- Controller selects a View (JSON or HTML) and sends it as a response.

### Summary

| Layer          | One-Liner                                                  |
| -------------- | ---------------------------------------------------------- |
| **Model**      | Manages _data_ and _rules of the domain_.                  |
| **View**       | Manages _how data is shown_ to the user.                   |
| **Controller** | Manages _how data flows_ between user, service, and model. |
