# Project Requirements Document (PRD)

## 1. Project Overview

The Maklon ERP Suite is a full-stack web application designed specifically for cosmetic contract manufacturers. It provides a pre-configured, modern, and scalable environment built on Next.js (App Router), TypeScript, and PostgreSQL. By offering core building blocks—like user authentication, role-based access, a customizable dashboard, and reusable UI components—this starter kit accelerates development of essential ERP modules such as Sales, Inventory, Manufacturing, and Finance.

This project exists to streamline end-to-end business processes in the Maklon (contract manufacturing) industry. Its key objectives are to ensure data integrity through type safety, enforce sound accounting practices (FIFO costing, COGS calculation, automated ledger entries), and deliver a consistent, professional user experience. Success will be measured by how quickly teams can roll out production-ready ERP features and maintain regulatory compliance in inventory and finance tracking.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (Version 1.0)**
- User Authentication & Role-Based Access Control (better-auth)
- Interactive Dashboard with KPI widgets (PO status, stock alerts, pending work orders)
- Procurement & Inventory Management (purchase orders, lot tracking with batch number and expiration date)
- Bill of Materials (BOM) definition and management
- Work Order creation and material issuance (FIFO logic, cost capture)
- Cost of Goods Sold (COGS) computation including Direct Labor Costs (DLC) and Manufacturing Overhead (MOH)
- Finance & Accounting Engine (automated general ledger entries for COGS, sales invoicing)
- Reusable UI components for forms and data tables (shadcn/ui + Tailwind CSS)
- Containerized development and deployment using Docker

**Out-of-Scope (Phase 2+ or Later)**
- Integration with external ERP/CRM systems or third-party APIs
- Advanced analytics and reporting dashboards (beyond basic KPIs)
- Multi-currency or global tax handling
- Mobile-first or native mobile application
- Supply chain partner portals or EDI integrations
- Real-time event streaming or WebSocket push notifications

## 3. User Flow

A new or existing user navigates to the application’s sign-in page. After entering credentials or registering a new account, the user is authenticated and directed to the central dashboard. The left sidebar lists modules: Dashboard, Procurement, Inventory, Manufacturing, Finance, and User Management (for admins). The main area shows KPI cards—open purchase orders, low-stock alerts by expiration date, and pending work orders—providing a quick operational overview.

From the sidebar, the user selects the Procurement module to create a new Purchase Order. The form captures vendor, materials, batch number, unit cost, and expiration date. On submission, the backend API records a new inventory lot. Next, the user moves to Manufacturing, where they define a Bill of Materials and create a Work Order. The system applies FIFO logic to issue raw materials, calculates costs, and updates work-in-progress. Finally, in Finance, the user reviews automated general ledger entries for completed work orders and issues sales invoices, ensuring the COGS and revenue are recorded accurately.

## 4. Core Features

- **Authentication & Authorization**: Sign-up, sign-in, sign-out flows; role definitions (e.g., ‘sales_rep’, ‘warehouse_manager’, ‘accountant’).
- **Dashboard**: Configurable KPI widgets for open POs, inventory alerts, work-order status, financial summaries.
- **Procurement Module**: Purchase Order entry, inventory lot creation (batch number, expiration date, unit cost).
- **Inventory Management**: Lot detail lists with filtering/sorting, stock level tracking, expiration alerts.
- **BOM Management**: Define multi-level bills of materials for finished products.
- **Work Order Module**: Create WOs, issue materials via FIFO, record DLC & MOH, track status.
- **Cost Calculations**: FIFO inventory valuation, COGS computation for finished goods.
- **Financial Engine**: Automated general ledger entries (debit/credit for raw materials, WIP, COGS, revenue); basic invoicing endpoint.
- **Reusable UI Components**: Data tables, forms, date pickers, modals, buttons (via shadcn/ui & Tailwind CSS).
- **API-Driven Logic**: Next.js API routes encapsulating all critical calculations and database transactions.
- **Containerization**: Docker setup for consistent development and simplified deployment.

## 5. Tech Stack & Tools

- **Frontend**: Next.js (App Router), React, TypeScript
- **Styling & Components**: Tailwind CSS, shadcn/ui
- **Authentication**: better-auth
- **Backend & API**: Next.js API Routes, TypeScript, Drizzle ORM
- **Database**: PostgreSQL
- **Containerization**: Docker (Dockerfile, docker-compose)
- **Version Control**: Git (GitHub)
- **Testing (recommended)**: Jest for unit tests, Playwright/Cypress for end-to-end tests

## 6. Non-Functional Requirements

- **Performance**: Page load under 2s on 3G; API response under 200ms for standard queries.
- **Security**: OWASP Top 10 compliance; HTTPS; encrypted secrets; role-based route protection.
- **Data Integrity**: All multi-table operations in database transactions; end-to-end type safety with TypeScript + Drizzle.
- **Scalability**: Modular code structure supporting horizontal scaling; stateless APIs.
- **Usability**: Responsive UI; ADA WCAG 2.1 AA accessibility standards.
- **Auditability**: Comprehensive logging of inventory and financial operations for compliance.

## 7. Constraints & Assumptions

- **Constraints**:
  - Must use Next.js App Router and Drizzle ORM.  
  - PostgreSQL is the single relational database.  
  - Docker is required for dev & prod parity.  
- **Assumptions**:
  - User base is small to medium (tens to hundreds of concurrent users).  
  - Team will define detailed role permissions before launch.  
  - Regulatory requirements (e.g., Sarbanes-Oxley, GMP) will be mapped to logging/audit features.  
  - Node.js v18+ environment across dev and production.

## 8. Known Issues & Potential Pitfalls

- **Transactional Integrity**: Forgetting to wrap multi-table updates (e.g., inventory + ledger) in a single transaction could lead to data inconsistencies.  
  *Mitigation*: Enforce transaction utility functions in `/lib` and review critical flows in code reviews.

- **Concurrency in FIFO**: High concurrency might cause race conditions when issuing materials.  
  *Mitigation*: Use database row-level locking or serialized transaction isolation for key tables.

- **Pagination & Performance**: Loading large inventory or ledger tables can degrade performance.  
  *Mitigation*: Implement cursor-based pagination and backend filtering.

- **Date/Time Zones**: Expiration dates and timestamps may become inconsistent across time zones.  
  *Mitigation*: Store all dates in UTC and display in user’s local timezone.

- **Role-Based Access Gaps**: Missing or overly broad permissions can expose sensitive endpoints.  
  *Mitigation*: Define a clear permission matrix and automate route protection checks.

With this PRD as the single source of truth, the AI and development team can confidently generate detailed technical documents—Tech Stack specs, Frontend Guidelines, Backend Architecture, File Structures—without ambiguity.