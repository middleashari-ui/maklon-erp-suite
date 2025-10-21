# Backend Structure Document for maklon-erp-suite

This document describes the backend setup for the Maklon ERP system. It covers the architecture, database, APIs, hosting, infrastructure, security, monitoring, and maintenance. By the end, you will understand how every piece fits together.

## 1. Backend Architecture

### Overall Design
- The backend is built with Next.js API Routes, running on Node.js. Each API route lives under `/app/api` and handles a specific business function.  
- We use the serverless or containerized model, so each endpoint can scale independently.
- The business logic (e.g., FIFO calculations, cost of goods sold) lives on the server side to ensure data integrity and security.

### Frameworks and Patterns
- Next.js App Router for page rendering and API routes in one unified framework.  
- Drizzle ORM for a type-safe interface to PostgreSQL. Our database schema definitions in TypeScript match the SQL schema exactly.  
- Docker for containerization, ensuring consistent environments in development and production.

### Scalability, Maintainability, and Performance
- **Scalability:** Each API route can be scaled horizontally (additional containers or serverless function instances).  
- **Maintainability:** Modular project layout (`/app`, `/db`, `/components`, `/lib`) keeps code organized by domain (sales, inventory, manufacturing, finance).  
- **Performance:** Critical queries are optimized with proper indexing. Caching layers (Redis) handle frequent lookups like inventory levels.  

## 2. Database Management

### Database Technology
- We use **PostgreSQL**, a robust relational database.  
- **Drizzle ORM** provides a type-safe mapping between TypeScript models and SQL tables.

### Data Structure and Practices
- Data is normalized into distinct tables: users, roles, materials, inventory lots, work orders, general ledger entries, etc.  
- We use database transactions for multi-step operations (e.g., issuing materials for a work order) to ensure atomicity.  
- Indexes on key columns (`expiration_date`, `batch_number`, `user_id`) speed up queries.  
- Migration scripts in `/db/migrations` keep the schema in sync across environments.

## 3. Database Schema

Below is a human-readable overview, followed by SQL definitions.

### Human-Readable Schema
- **users**: Stores user accounts and links to roles.  
- **roles**: Defines permissions (e.g., warehouse_manager, accountant).  
- **materials**: Master list of raw and packaging materials.  
- **purchase_orders**: Records of supplier orders.  
- **purchase_order_items**: Line items for each purchase order.  
- **boms**: Bill of Materials for finished products.  
- **inventory_lots**: Tracks material batches with batch number, expiration date, quantity, and unit cost.  
- **work_orders**: Production orders for finished goods.  
- **work_order_items**: Materials issued to each work order.  
- **general_ledger_entries**: Financial journal entries (COGS, inventory, sales, etc.).

### PostgreSQL Schema (SQL)
```sql
CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role_id INT REFERENCES roles(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE materials (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  unit VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE purchase_orders (
  id SERIAL PRIMARY KEY,
  supplier VARCHAR(100) NOT NULL,
  order_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE purchase_order_items (
  id SERIAL PRIMARY KEY,
  purchase_order_id INT REFERENCES purchase_orders(id),
  material_id INT REFERENCES materials(id),
  quantity NUMERIC(12, 2) NOT NULL,
  unit_cost NUMERIC(12, 2) NOT NULL
);

CREATE TABLE boms (
  id SERIAL PRIMARY KEY,
  product_name VARCHAR(100) NOT NULL,
  version INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE inventory_lots (
  id SERIAL PRIMARY KEY,
  material_id INT REFERENCES materials(id),
  batch_number VARCHAR(50) NOT NULL,
  expiration_date DATE NOT NULL,
  quantity NUMERIC(12, 2) NOT NULL,
  unit_cost NUMERIC(12, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE work_orders (
  id SERIAL PRIMARY KEY,
  product_name VARCHAR(100) NOT NULL,
  quantity NUMERIC(12, 2) NOT NULL,
  status VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE work_order_items (
  id SERIAL PRIMARY KEY,
  work_order_id INT REFERENCES work_orders(id),
  inventory_lot_id INT REFERENCES inventory_lots(id),
  quantity_used NUMERIC(12, 2) NOT NULL,
  cost NUMERIC(12, 2) NOT NULL
);

CREATE TABLE general_ledger_entries (
  id SERIAL PRIMARY KEY,
  account VARCHAR(100) NOT NULL,
  debit NUMERIC(14, 2) DEFAULT 0,
  credit NUMERIC(14, 2) DEFAULT 0,
  description TEXT,
  entry_date TIMESTAMP DEFAULT NOW()
);
```

## 4. API Design and Endpoints

We follow REST conventions. All routes live under `/app/api`.

### Authentication
- `POST /api/auth/sign-up`: Create a new user.  
- `POST /api/auth/sign-in`: Login and return a session token.  
- `POST /api/auth/sign-out`: Invalidate the session.

### User & Roles
- `GET /api/users`: List users (admin only).  
- `GET /api/users/:id`: Get user details.  
- `PUT /api/users/:id`: Update a user (role changes).

### Materials & Inventory
- `GET /api/materials`: List all materials.  
- `POST /api/materials`: Add a new material.  
- `GET /api/inventory-lots`: List inventory batches.  
- `POST /api/inventory-lots`: Receive a new batch (records batch number, expiration date, cost).

### Purchase Orders
- `GET /api/purchase-orders`: List orders.  
- `POST /api/purchase-orders`: Create an order with items.  
- `PUT /api/purchase-orders/:id/status`: Update order status.

### Bill of Materials
- `GET /api/boms`: List BOMs.  
- `POST /api/boms`: Create a new BOM.  
- `PUT /api/boms/:id`: Update BOM details.

### Work Orders
- `GET /api/work-orders`: List work orders.  
- `POST /api/work-orders`: Create a new work order.  
- `POST /api/work-orders/:id/issue-materials`: Issue materials via FIFO.  
- `PUT /api/work-orders/:id/status`: Update status (e.g., completed).

### General Ledger
- `GET /api/ledger-entries`: List financial entries.  
- `POST /api/ledger-entries`: Create a manual journal entry.  

## 5. Hosting Solutions

- We use **Docker** containers for consistent deployments.  
- Recommended cloud: **AWS ECS** (Elastic Container Service) or **AWS Fargate** for serverless containers.  
- Static assets (images, icons) served via **Amazon S3** + **CloudFront CDN** for fast delivery.

Benefits:
- High availability with auto-scaling.  
- Pay-as-you-go: only pay for what you use.  
- Built-in monitoring and security features in AWS.

## 6. Infrastructure Components

- **Load Balancer**: AWS Application Load Balancer distributes traffic across containers.  
- **Caching**: Redis (Elasticache) caches inventory queries and session data.  
- **CDN**: CloudFront for serving static assets globally with low latency.  
- **Message Queue** (optional): SQS for decoupling long-running tasks (e.g., bulk ledger entry generation).

These work together to ensure fast response times, high throughput, and resilience to failures.

## 7. Security Measures

- **Authentication & Authorization**: `better-auth` library manages sessions, password hashing, and role-based access control.  
- **HTTPS Everywhere**: TLS certificates (AWS Certificate Manager) enforce encrypted connections.  
- **Data Encryption**: At-rest encryption for PostgreSQL and S3 buckets.  
- **Environment Variables**: Secrets (DB credentials, API keys) stored in AWS Secrets Manager or Parameter Store.  
- **Input Validation & Sanitization**: All API inputs are validated to prevent SQL injection and XSS attacks.
- **Audit Logging**: All critical operations (inventory changes, financial entries) are logged for compliance.

## 8. Monitoring and Maintenance

### Monitoring Tools
- **AWS CloudWatch**: Tracks CPU, memory, and container health.  
- **Datadog / New Relic**: Application performance monitoring (APM) for detailed traces.  
- **Log Aggregation**: Fluentd or AWS FireLens collects logs into CloudWatch Logs or Elasticsearch.

### Maintenance Strategies
- **Automated Backups**: Daily PostgreSQL backups with point-in-time recovery.  
- **Rolling Deployments**: Canary or blue/green deployments to minimize downtime.  
- **Regular Updates**: Schedule maintenance windows for OS, Docker, and library updates.  
- **Health Checks**: Liveness and readiness probes for containers to auto-restart unhealthy instances.

## 9. Conclusion and Overall Backend Summary

The backend for maklon-erp-suite uses Next.js API Routes on Node.js, PostgreSQL with Drizzle ORM, and Docker. This combination delivers a scalable, secure, and maintainable foundation for the Maklon ERP system. Key strengths include:

- **Type-Safe Database**: Drizzle ORM prevents schema mismatches.  
- **Modular API Design**: Clear separation of concerns for each ERP module.  
- **Robust Security**: Role-based access, encryption, and audit logging.  
- **Reliable Hosting**: AWS services with auto-scaling and high availability.  
- **Monitoring & Maintenance**: Automated tools keep the system healthy and up-to-date.

With this setup, developers can confidently build sales, inventory, manufacturing, and finance modules on top of a rock-solid backend.  

**End of Document**