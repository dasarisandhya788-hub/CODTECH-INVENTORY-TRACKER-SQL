# Inventory Tracker (SQL)

## Internship Information
* **Intern ID:** CITS8539
* **Full Name:** Dasari Sandhya
* **Project Name:** Inventory Tracker (SQL)
* **Domain:** CODTECH Full Stack Web Development Internship

---

## Project Overview
The **Inventory Tracker (SQL)** is a complete, production-ready, and responsive full-stack inventory management web application. Designed to replace disconnected Excel files and frontend-only mockups, this project integrates a React/Vite frontend with a Node.js/Express backend that persists data in a relational MySQL database. 

It provides warehouses, retail outlets, and businesses with real-time tracking of their stock quantities, automated alert status for low or out-of-stock items, and a persistent transaction log auditing every single database operation.

### Project Objectives
* **Persistent Relational Storage:** Store all inventories, categories, suppliers, and transaction histories securely in a structured SQL database.
* **Warehouse KPIs & Insights:** Render real-time warehouse metrics, stock levels by category, and low-stock warning panels directly on an interactive dashboard.
* **Complete Product CRUD:** Add, retrieve, edit, and delete inventory products with robust validations.
* **Automatic Audit Log:** Maintain a strict ledger of all warehouse actions (Product Creation, Updates, Stock Additions, Stock Reductions, and Product Deletions) to prevent stock discrepancy.
* **Responsive, Premium Interface:** WOW the user with a dark tech UI that scales fluidly across desktop, tablet, and mobile.

---

## Core Features
1. **Interactive Dashboard:** Display real-time KPI metrics (Total products, total stock, inventory monetary value, low stock warnings, out-of-stock warnings, active categories, and active suppliers) and visualizations (Recharts stock levels bar charts, category values pie charts, and low stock progress indicators).
2. **Product Catalog:** List all items in a detailed table specifying SKU, quantity, minimum safety thresholds, unit prices, total computed values ($), and statuses.
3. **Multi-Criteria Filter & Sort:** Combine search terms with category selectors, supplier selectors, stock statuses (In Stock, Low Stock, Out of Stock), and dynamic sort configurations (Name, Qty, Price, Value) to drill down through items.
4. **Interactive CRUD Dialogs:** Create and edit products using validated inputs, automatically loading active categories and suppliers dynamically.
5. **Quick Stock Adjustment:** Modify stock quantities with a simple modal. Prevents stock from dipping below zero and displays warning alerts if negative stock is attempted.
6. **SQL Audit Log:** A complete record of stock actions. If a product is deleted, its name and audit trail are preserved in the transaction history via foreign key nullification rules.
7. **Category and Supplier Managers:** Dedicated panels to manage wholesale vendors and classification categories without duplicates.

---

## Tech Stack
* **Frontend:** React 18, Vite, JavaScript, CSS (Custom Slate Dark Theme & Glassmorphism styles), Bootstrap 5 (Layout layout support), Recharts (Visualizations), Lucide React (Icons).
* **Backend:** Node.js, Express.js (REST API server), Morgan (HTTP logger), CORS middleware.
* **Database:** MySQL (Relational storage with constraints, default character sets, foreign keys, and indexes).
* **Connection Client:** `mysql2/promise` (Promisified connection pool for async/await execution).

---

## System Architecture

```mermaid
graph TD
    User([User Browser]) -->|HTTP Requests| ReactApp[React Frontend - Port 3000]
    ReactApp -->|REST API Calls Proxy| ExpressServer[Express Backend - Port 5000]
    ExpressServer -->|Connection Pool| MySQL[(MySQL Database - Port 3306)]
    
    subgraph Frontend Pages
        ReactApp --> Page1[Dashboard Overview]
        ReactApp --> Page2[Inventory Table]
        ReactApp --> Page3[Category Manager]
        ReactApp --> Page4[Supplier Directory]
        ReactApp --> Page5[Audit Logs]
    end
```

---

## Folder Structure

```text
CODTECH-INVENTORY-TRACKER-(SQL)/
│
├── backend/
│   ├── config/
│   │   └── db.js                 # MySQL Pool setup & connection test
│   ├── controllers/
│   │   ├── categoryController.js  # Category operations
│   │   ├── dashboardController.js # Aggregations & chart data
│   │   ├── productController.js   # Product CRUD & stock actions
│   │   ├── supplierController.js  # Supplier operations
│   │   └── transactionController.js# Audit log fetcher
│   ├── routes/
│   │   ├── categoryRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── productRoutes.js
│   │   ├── supplierRoutes.js
│   │   └── transactionRoutes.js
│   ├── package.json
│   └── server.js                 # Express server entry & global error handlers
│
├── database/
│   ├── schema.sql                # MySQL tables and indexes configuration
│   └── seed.sql                  # Initial seed dataset (products, categories, transactions)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProductForm.jsx   # Add/Edit validator form
│   │   │   └── StockModal.jsx    # Add/Remove stock popup
│   │   ├── pages/
│   │   │   ├── Categories.jsx    # Category manager view
│   │   │   ├── Dashboard.jsx     # Stats, charts & progress indicators
│   │   │   ├── Inventory.jsx     # Searchable catalog table
│   │   │   ├── Suppliers.jsx     # Sourcing supplier editor
│   │   │   └── Transactions.jsx  # Audit log history table
│   │   ├── services/
│   │   │   └── api.js            # Standard Fetch wrappers
│   │   ├── App.jsx               # Layout, sidebar & alert status
│   │   ├── index.css             # Premium custom styling (Glassmorphism & animations)
│   │   └── main.jsx              # React entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js            # Vite config & proxy target redirection
│
├── .env.example                  # Environment placeholders
├── .gitignore                    # Excluded files
├── package.json                  # Root runner script orchestrator
└── README.md                     # Documentation
```

---

## Database Architecture (SQL Schema)

### Tables
1. **`categories`**: Defines product classification tiers.
   * `id` INT Auto Increment PRIMARY KEY
   * `name` VARCHAR(255) UNIQUE NOT NULL
   * `description` TEXT
   * `created_at` TIMESTAMP
2. **`suppliers`**: Stores wholesale partners.
   * `id` INT Auto Increment PRIMARY KEY
   * `name` VARCHAR(255) NOT NULL
   * `contact_person` VARCHAR(255)
   * `email` VARCHAR(255)
   * `phone` VARCHAR(50)
   * `address` TEXT
   * `created_at` TIMESTAMP
3. **`products`**: Main inventory repository.
   * `id` INT Auto Increment PRIMARY KEY
   * `name` VARCHAR(255) NOT NULL
   * `sku` VARCHAR(100) UNIQUE NOT NULL
   * `category_id` INT (FOREIGN KEY referencing categories.id, `ON DELETE SET NULL`)
   * `supplier_id` INT (FOREIGN KEY referencing suppliers.id, `ON DELETE SET NULL`)
   * `quantity` INT (Default 0, Non-Negative CHECK constraint)
   * `minimum_stock_level` INT (Default 0, Non-Negative CHECK constraint)
   * `unit_price` DECIMAL(10,2) (Default 0.00, Non-Negative CHECK constraint)
   * `description` TEXT
   * `created_at` TIMESTAMP
   * `updated_at` TIMESTAMP
4. **`inventory_transactions`**: System logs.
   * `id` INT Auto Increment PRIMARY KEY
   * `product_id` INT (FOREIGN KEY referencing products.id, `ON DELETE SET NULL`)
   * `product_name` VARCHAR(255) NOT NULL (Retained as text if product record is deleted)
   * `transaction_type` ENUM('Product Created', 'Product Updated', 'Stock Added', 'Stock Removed', 'Product Deleted')
   * `quantity_changed` INT NOT NULL
   * `previous_quantity` INT NOT NULL
   * `new_quantity` INT NOT NULL
   * `created_at` TIMESTAMP

---

## API Documentation

### 1. Dashboard API
* **GET `/api/dashboard/stats`**
  * Returns dashboard KPI summary aggregates and compiled dataset for categories stock levels and values.

### 2. Products API
* **GET `/api/products`**
  * Fetches products. Supports optional URL parameters: `search` (partial search for SKU, name, supplier, category), `category` (id filter), `supplier` (id filter), `status` ('In Stock', 'Low Stock', 'Out of Stock'), `sort` (by field name), and `order` ('asc'|'desc').
* **GET `/api/products/:id`**
  * Fetches details of a specific product.
* **POST `/api/products`**
  * Creates a new product. Triggers creation transaction log.
  * Body: `{ name, sku, category_id, supplier_id, quantity, minimum_stock_level, unit_price, description }`
* **PUT `/api/products/:id`**
  * Modifies product details. Logs transaction details.
* **DELETE `/api/products/:id`**
  * Deletes a product. Records a deletion log preserving the product name inside SQL transactions.
* **POST `/api/products/:id/stock`**
  * Adjusts product stock levels.
  * Body: `{ action: 'add'|'remove', quantity: integer }`

### 3. Categories API
* **GET `/api/categories`**
  * Fetches all classification categories.
* **POST `/api/categories`**
  * Registers a category. Body: `{ name, description }`
* **PUT `/api/categories/:id`**
  * Updates category details.
* **DELETE `/api/categories/:id`**
  * Deletes a category. Linked products have their category column set to NULL.

### 4. Suppliers API
* **GET `/api/suppliers`**
  * Fetches all suppliers.
* **POST `/api/suppliers`**
  * Registers a supplier. Body: `{ name, contact_person, email, phone, address }`
* **PUT `/api/suppliers/:id`**
  * Updates supplier parameters.
* **DELETE `/api/suppliers/:id`**
  * Deletes a supplier. Linked products have their supplier column set to NULL.

### 5. Transactions API
* **GET `/api/transactions`**
  * Fetches list of all warehouse transactions (most recent actions first).

---

## Installation & Setup Guide

### 1. Database Setup
1. Open your MySQL terminal or database management tool (e.g. phpMyAdmin, MySQL Workbench).
2. Run the database schema file to initialize database and tables:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
3. Load the pre-configured mock items and initial transaction history using the seed script:
   ```bash
   mysql -u root -p < database/seed.sql
   ```

### 2. Environment Variables Setup
Copy `.env.example` in the root folder to a new file named `.env`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=inventory_tracker
```
*Note: Make sure to update `DB_USER` and `DB_PASSWORD` to match your local MySQL credentials.*

### 3. Running the Project Locally
You can run the frontend and backend together using the root workspace helper scripts:
1. Open a terminal in the root workspace directory.
2. Install all root, backend, and frontend dependencies at once:
   ```bash
   npm run install-all
   ```
3. Run the development environment:
   ```bash
   npm run dev
   ```
   *This commands executes Vite on [http://localhost:3000](http://localhost:3000) and Express on [http://localhost:5000](http://localhost:5000) concurrently.*

Alternatively, you can run them in separate terminals:
* **Backend:**
  ```bash
  cd backend
  npm install
  npm start
  ```
* **Frontend:**
  ```bash
  cd frontend
  npm install
  npm run dev
  ```

---

## Verification and Testing Checklist

### 1. Database Connectivity Checks
* Verify if Node server connection test returns: `✅ Successfully connected to the SQL Database.` on startup.
* Verify if database credentials failure or server shutdown shows: `❌ Database connection failed.` and responds API endpoints with code `500`.

### 2. Validation & Safety Checks
* Attempt to create a product with a duplicate SKU. Verify backend responds with code `400`: `"Duplicate entry detected..."` and shows a validation message in the form.
* Attempt to enter negative numbers for quantity, price, or safety margins. Verify frontend prevents form submission and shows clear errors.
* Attempt to remove more stock than available using the Quick Stock modal. Verify that the operation is blocked and returns `"Insufficient stock..."` without updating database columns.

### 3. Persist and Restart Checks
* Add a new product, edit its description, and add 25 units to its stock.
* Check if a transaction log is visible in the Audit Log list.
* Stop the frontend and backend servers.
* Restart both servers and reload the page. Verify the stock details, numbers, and logs are preserved.

### 4. Responsive Layout Verification
* Verify sidebar collapses and transitions into a top header with a responsive toggling menu on tablet and mobile viewports.
* Verify tables and grids rearrange into single column designs smoothly.

---

## Security Considerations
* **SQL Injection Prevention:** All raw user inputs mapped inside controllers are processed using parameterized database queries (prepared statements).
* **Database Secrets Isolation:** All credentials (user, hosts, port, passwords) are loaded strictly via dotenv `.env` file at runtime, which is hidden from Git tracking. No credentials exist inside the repository source code.
* **Backend Validation Layer:** Controllers validate data schemas and constraints prior to execution on the SQL connection pool, protecting database integrity even if API requests bypass frontend logic.

---

## Author
* **Intern Name:** Dasari Sandhya
* **Intern ID:** CITS8539
* **Project:** Inventory Tracker (SQL)
* **Institution:** CODTECH IT Solutions Full Stack Web Development Internship
