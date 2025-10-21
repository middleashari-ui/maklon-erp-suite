-- ERP Schema Migration
-- Complete ERP system for Cosmetic Contract Manufacturing

-- Enums
CREATE TYPE IF NOT EXISTS "customer_type" AS ENUM('retail', 'distributor', 'wholesale', 'individual');
CREATE TYPE IF NOT EXISTS "supplier_type" AS ENUM('raw_material', 'packaging', 'service', 'logistics');
CREATE TYPE IF NOT EXISTS "product_type" AS ENUM('finished_goods', 'raw_material', 'packaging', 'consumable');
CREATE TYPE IF NOT EXISTS "material_category" AS ENUM('active', 'base', 'additive', 'preservative', 'fragrance', 'color', 'packaging');
CREATE TYPE IF NOT EXISTS "uom" AS ENUM('kg', 'g', 'l', 'ml', 'pcs', 'box', 'carton');
CREATE TYPE IF NOT EXISTS "order_status" AS ENUM('draft', 'confirmed', 'in_production', 'ready', 'shipped', 'delivered', 'cancelled');
CREATE TYPE IF NOT EXISTS "production_status" AS ENUM('planned', 'released', 'in_progress', 'completed', 'cancelled');
CREATE TYPE IF NOT EXISTS "quality_status" AS ENUM('pending', 'approved', 'rejected', 'quarantine');
CREATE TYPE IF NOT EXISTS "payment_status" AS ENUM('unpaid', 'partial', 'paid', 'overdue');
CREATE TYPE IF NOT EXISTS "inventory_transaction" AS ENUM('receipt', 'issue', 'adjustment', 'return', 'transfer');

-- Customers Table
CREATE TABLE IF NOT EXISTS "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"type" "customer_type" NOT NULL,
	"email" text,
	"phone" text,
	"address" text,
	"city" text,
	"province" text,
	"postal_code" text,
	"country" text DEFAULT 'Indonesia',
	"tax_id" text,
	"contact_person" text,
	"contact_person_phone" text,
	"credit_limit" numeric(15, 2) DEFAULT 0 NOT NULL,
	"payment_terms" integer DEFAULT 30 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "customers_code_unique" UNIQUE("code")
);

-- Suppliers Table
CREATE TABLE IF NOT EXISTS "suppliers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"type" "supplier_type" NOT NULL,
	"email" text,
	"phone" text,
	"address" text,
	"city" text,
	"province" text,
	"postal_code" text,
	"country" text DEFAULT 'Indonesia',
	"tax_id" text,
	"contact_person" text,
	"contact_person_phone" text,
	"payment_terms" integer DEFAULT 30 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "suppliers_code_unique" UNIQUE("code")
);

-- Raw Materials Table
CREATE TABLE IF NOT EXISTS "raw_materials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"category" "material_category" NOT NULL,
	"base_uom" "uom" NOT NULL,
	"current_stock" numeric(15, 3) DEFAULT 0 NOT NULL,
	"min_stock" numeric(15, 3) DEFAULT 0 NOT NULL,
	"max_stock" numeric(15, 3),
	"standard_cost" numeric(15, 4) DEFAULT 0 NOT NULL,
	"average_cost" numeric(15, 4) DEFAULT 0 NOT NULL,
	"last_purchase_cost" numeric(15, 4) DEFAULT 0 NOT NULL,
	"shelf_life_months" integer,
	"storage_condition" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "raw_materials_code_unique" UNIQUE("code")
);

-- Finished Products Table
CREATE TABLE IF NOT EXISTS "finished_products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"category" text,
	"base_uom" "uom" NOT NULL,
	"current_stock" numeric(15, 3) DEFAULT 0 NOT NULL,
	"min_stock" numeric(15, 3) DEFAULT 0 NOT NULL,
	"max_stock" numeric(15, 3),
	"standard_cost" numeric(15, 4) DEFAULT 0 NOT NULL,
	"average_cost" numeric(15, 4) DEFAULT 0 NOT NULL,
	"selling_price" numeric(15, 2) DEFAULT 0 NOT NULL,
	"shelf_life_months" integer,
	"storage_condition" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "finished_products_code_unique" UNIQUE("code")
);

-- Bill of Materials Table
CREATE TABLE IF NOT EXISTS "bill_of_materials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"version" text DEFAULT '1.0' NOT NULL,
	"effective_date" timestamp DEFAULT now() NOT NULL,
	"expiry_date" timestamp,
	"is_active" boolean DEFAULT true NOT NULL,
	"total_standard_cost" numeric(15, 4) DEFAULT 0 NOT NULL,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "bom_product_version_unique" UNIQUE("product_id", "version")
);

-- BOM Lines Table
CREATE TABLE IF NOT EXISTS "bom_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"bom_id" uuid NOT NULL,
	"raw_material_id" uuid NOT NULL,
	"quantity" numeric(15, 4) NOT NULL,
	"uom" "uom" NOT NULL,
	"waste_percentage" numeric(5, 2) DEFAULT 0 NOT NULL,
	"unit_cost" numeric(15, 4) DEFAULT 0 NOT NULL,
	"total_cost" numeric(15, 4) DEFAULT 0 NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

-- Sales Orders Table
CREATE TABLE IF NOT EXISTS "sales_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_number" text NOT NULL,
	"customer_id" uuid NOT NULL,
	"order_date" timestamp DEFAULT now() NOT NULL,
	"delivery_date" timestamp,
	"status" "order_status" DEFAULT 'draft' NOT NULL,
	"subtotal" numeric(15, 2) DEFAULT 0 NOT NULL,
	"tax_amount" numeric(15, 2) DEFAULT 0 NOT NULL,
	"total_amount" numeric(15, 2) DEFAULT 0 NOT NULL,
	"payment_status" "payment_status" DEFAULT 'unpaid' NOT NULL,
	"payment_terms" integer DEFAULT 30 NOT NULL,
	"delivery_address" text,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "sales_orders_order_number_unique" UNIQUE("order_number")
);

-- Sales Order Lines Table
CREATE TABLE IF NOT EXISTS "sales_order_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sales_order_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"quantity" numeric(15, 3) NOT NULL,
	"uom" "uom" NOT NULL,
	"unit_price" numeric(15, 2) NOT NULL,
	"total_price" numeric(15, 2) NOT NULL,
	"moq" numeric(15, 3) NOT NULL,
	"delivery_date" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

-- Product MOQs Table
CREATE TABLE IF NOT EXISTS "product_moqs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"customer_id" uuid,
	"min_quantity" numeric(15, 3) NOT NULL,
	"uom" "uom" NOT NULL,
	"effective_date" timestamp DEFAULT now() NOT NULL,
	"expiry_date" timestamp,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "product_moqs_product_customer_unique" UNIQUE("product_id", "customer_id")
);

-- Purchase Orders Table
CREATE TABLE IF NOT EXISTS "purchase_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_number" text NOT NULL,
	"supplier_id" uuid NOT NULL,
	"order_date" timestamp DEFAULT now() NOT NULL,
	"expected_delivery_date" timestamp,
	"status" "order_status" DEFAULT 'draft' NOT NULL,
	"subtotal" numeric(15, 2) DEFAULT 0 NOT NULL,
	"tax_amount" numeric(15, 2) DEFAULT 0 NOT NULL,
	"total_amount" numeric(15, 2) DEFAULT 0 NOT NULL,
	"payment_status" "payment_status" DEFAULT 'unpaid' NOT NULL,
	"payment_terms" integer DEFAULT 30 NOT NULL,
	"delivery_address" text,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "purchase_orders_order_number_unique" UNIQUE("order_number")
);

-- Purchase Order Lines Table
CREATE TABLE IF NOT EXISTS "purchase_order_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"purchase_order_id" uuid NOT NULL,
	"raw_material_id" uuid NOT NULL,
	"quantity" numeric(15, 3) NOT NULL,
	"uom" "uom" NOT NULL,
	"unit_price" numeric(15, 4) NOT NULL,
	"total_price" numeric(15, 2) NOT NULL,
	"expected_delivery_date" timestamp,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

-- Inventory Lots Table
CREATE TABLE IF NOT EXISTS "inventory_lots" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lot_number" text NOT NULL,
	"raw_material_id" uuid,
	"product_id" uuid,
	"purchase_order_id" uuid,
	"work_order_id" uuid,
	"batch_number" text,
	"initial_quantity" numeric(15, 3) NOT NULL,
	"current_quantity" numeric(15, 3) NOT NULL,
	"uom" "uom" NOT NULL,
	"unit_cost" numeric(15, 4) NOT NULL,
	"manufacture_date" timestamp,
	"expiry_date" timestamp,
	"received_date" timestamp DEFAULT now() NOT NULL,
	"location" text,
	"status" text DEFAULT 'available' NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "inventory_lots_lot_number_unique" UNIQUE("lot_number")
);

-- Inventory Transactions Table
CREATE TABLE IF NOT EXISTS "inventory_transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"transaction_number" text NOT NULL,
	"transaction_type" "inventory_transaction" NOT NULL,
	"lot_id" uuid NOT NULL,
	"raw_material_id" uuid,
	"product_id" uuid,
	"reference_id" uuid,
	"reference_type" text,
	"quantity" numeric(15, 3) NOT NULL,
	"uom" "uom" NOT NULL,
	"unit_cost" numeric(15, 4) DEFAULT 0 NOT NULL,
	"total_cost" numeric(15, 2) DEFAULT 0 NOT NULL,
	"balance_after" numeric(15, 3) NOT NULL,
	"transaction_date" timestamp DEFAULT now() NOT NULL,
	"location" text,
	"reason" text,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "inventory_transactions_transaction_number_unique" UNIQUE("transaction_number")
);

-- Work Orders Table
CREATE TABLE IF NOT EXISTS "work_orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_number" text NOT NULL,
	"sales_order_id" uuid,
	"bom_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"planned_quantity" numeric(15, 3) NOT NULL,
	"uom" "uom" NOT NULL,
	"produced_quantity" numeric(15, 3) DEFAULT 0 NOT NULL,
	"batch_number" text,
	"status" "production_status" DEFAULT 'planned' NOT NULL,
	"quality_status" "quality_status" DEFAULT 'pending' NOT NULL,
	"planned_start_date" timestamp,
	"actual_start_date" timestamp,
	"planned_end_date" timestamp,
	"actual_end_date" timestamp,
	"material_cost" numeric(15, 2) DEFAULT 0 NOT NULL,
	"labor_cost" numeric(15, 2) DEFAULT 0 NOT NULL,
	"overhead_cost" numeric(15, 2) DEFAULT 0 NOT NULL,
	"total_cost" numeric(15, 2) DEFAULT 0 NOT NULL,
	"unit_cost" numeric(15, 4) DEFAULT 0 NOT NULL,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "work_orders_order_number_unique" UNIQUE("order_number")
);

-- Material Issues Table
CREATE TABLE IF NOT EXISTS "material_issues" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"issue_number" text NOT NULL,
	"work_order_id" uuid NOT NULL,
	"lot_id" uuid NOT NULL,
	"raw_material_id" uuid NOT NULL,
	"bom_line_id" uuid,
	"issued_quantity" numeric(15, 4) NOT NULL,
	"uom" "uom" NOT NULL,
	"unit_cost" numeric(15, 4) NOT NULL,
	"total_cost" numeric(15, 2) NOT NULL,
	"issued_date" timestamp DEFAULT now() NOT NULL,
	"issued_by" uuid,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "material_issues_issue_number_unique" UNIQUE("issue_number")
);

-- Production Batches Table
CREATE TABLE IF NOT EXISTS "production_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_number" text NOT NULL,
	"work_order_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"quantity" numeric(15, 3) NOT NULL,
	"uom" "uom" NOT NULL,
	"manufacture_date" timestamp DEFAULT now() NOT NULL,
	"expiry_date" timestamp,
	"status" "quality_status" DEFAULT 'pending' NOT NULL,
	"quality_checked_by" uuid,
	"quality_check_date" timestamp,
	"quality_notes" text,
	"lot_number" text,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "production_batches_batch_number_unique" UNIQUE("batch_number")
);

-- Quality Checks Table
CREATE TABLE IF NOT EXISTS "quality_checks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"check_number" text NOT NULL,
	"batch_id" uuid NOT NULL,
	"check_type" text NOT NULL,
	"check_date" timestamp DEFAULT now() NOT NULL,
	"status" "quality_status" DEFAULT 'pending' NOT NULL,
	"checked_by" uuid,
	"specifications" jsonb,
	"results" jsonb,
	"passed" boolean,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "quality_checks_check_number_unique" UNIQUE("check_number")
);

-- Chart of Accounts Table
CREATE TABLE IF NOT EXISTS "chart_of_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"account_number" text NOT NULL,
	"account_name" text NOT NULL,
	"account_type" text NOT NULL,
	"parent_account_id" uuid,
	"level" integer DEFAULT 1 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "chart_of_accounts_account_number_unique" UNIQUE("account_number")
);

-- Journal Entries Table
CREATE TABLE IF NOT EXISTS "journal_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entry_number" text NOT NULL,
	"entry_date" timestamp DEFAULT now() NOT NULL,
	"description" text NOT NULL,
	"reference_type" text,
	"reference_id" uuid,
	"total_debit" numeric(15, 2) NOT NULL,
	"total_credit" numeric(15, 2) NOT NULL,
	"status" text DEFAULT 'posted' NOT NULL,
	"posted_by" uuid,
	"posted_date" timestamp,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "journal_entries_entry_number_unique" UNIQUE("entry_number")
);

-- Journal Entry Lines Table
CREATE TABLE IF NOT EXISTS "journal_entry_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entry_id" uuid NOT NULL,
	"account_id" uuid NOT NULL,
	"debit_amount" numeric(15, 2) DEFAULT 0 NOT NULL,
	"credit_amount" numeric(15, 2) DEFAULT 0 NOT NULL,
	"description" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);

-- COGS Calculations Table
CREATE TABLE IF NOT EXISTS "cogs_calculations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"work_order_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"batch_quantity" numeric(15, 3) NOT NULL,
	"material_cost" numeric(15, 2) NOT NULL,
	"labor_cost" numeric(15, 2) NOT NULL,
	"overhead_cost" numeric(15, 2) NOT NULL,
	"total_cost" numeric(15, 2) NOT NULL,
	"unit_cost" numeric(15, 4) NOT NULL,
	"calculation_date" timestamp DEFAULT now() NOT NULL,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "cogs_calculations_batch_id_unique" UNIQUE("batch_id")
);

-- Invoices Table
CREATE TABLE IF NOT EXISTS "invoices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invoice_number" text NOT NULL,
	"sales_order_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"invoice_date" timestamp DEFAULT now() NOT NULL,
	"due_date" timestamp NOT NULL,
	"subtotal" numeric(15, 2) DEFAULT 0 NOT NULL,
	"tax_amount" numeric(15, 2) DEFAULT 0 NOT NULL,
	"total_amount" numeric(15, 2) DEFAULT 0 NOT NULL,
	"paid_amount" numeric(15, 2) DEFAULT 0 NOT NULL,
	"balance_amount" numeric(15, 2) DEFAULT 0 NOT NULL,
	"status" "payment_status" DEFAULT 'unpaid' NOT NULL,
	"notes" text,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "invoices_invoice_number_unique" UNIQUE("invoice_number")
);

-- Invoice Lines Table
CREATE TABLE IF NOT EXISTS "invoice_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invoice_id" uuid NOT NULL,
	"product_id" uuid NOT NULL,
	"batch_id" uuid,
	"quantity" numeric(15, 3) NOT NULL,
	"uom" "uom" NOT NULL,
	"unit_price" numeric(15, 2) NOT NULL,
	"total_price" numeric(15, 2) NOT NULL,
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

-- Sequences Table
CREATE TABLE IF NOT EXISTS "sequences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sequence_name" text NOT NULL,
	"prefix" text NOT NULL,
	"current_number" integer DEFAULT 1 NOT NULL,
	"padding" integer DEFAULT 4 NOT NULL,
	"separator" text DEFAULT '-' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"last_updated" timestamp DEFAULT now() NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "sequences_sequence_name_unique" UNIQUE("sequence_name")
);

-- Foreign Key Constraints
ALTER TABLE "bill_of_materials" ADD CONSTRAINT "bill_of_materials_product_id_finished_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "finished_products"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "bom_lines" ADD CONSTRAINT "bom_lines_bom_id_bill_of_materials_id_fk" FOREIGN KEY ("bom_id") REFERENCES "bill_of_materials"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "bom_lines" ADD CONSTRAINT "bom_lines_raw_material_id_raw_materials_id_fk" FOREIGN KEY ("raw_material_id") REFERENCES "raw_materials"("id") ON DELETE restrict ON UPDATE no action;

ALTER TABLE "sales_orders" ADD CONSTRAINT "sales_orders_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE restrict ON UPDATE no action;

ALTER TABLE "sales_order_lines" ADD CONSTRAINT "sales_order_lines_sales_order_id_sales_orders_id_fk" FOREIGN KEY ("sales_order_id") REFERENCES "sales_orders"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "sales_order_lines" ADD CONSTRAINT "sales_order_lines_product_id_finished_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "finished_products"("id") ON DELETE restrict ON UPDATE no action;

ALTER TABLE "product_moqs" ADD CONSTRAINT "product_moqs_product_id_finished_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "finished_products"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "product_moqs" ADD CONSTRAINT "product_moqs_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "purchase_orders" ADD CONSTRAINT "purchase_orders_supplier_id_suppliers_id_fk" FOREIGN KEY ("supplier_id") REFERENCES "suppliers"("id") ON DELETE restrict ON UPDATE no action;

ALTER TABLE "purchase_order_lines" ADD CONSTRAINT "purchase_order_lines_purchase_order_id_purchase_orders_id_fk" FOREIGN KEY ("purchase_order_id") REFERENCES "purchase_orders"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "purchase_order_lines" ADD CONSTRAINT "purchase_order_lines_raw_material_id_raw_materials_id_fk" FOREIGN KEY ("raw_material_id") REFERENCES "raw_materials"("id") ON DELETE restrict ON UPDATE no action;

ALTER TABLE "inventory_lots" ADD CONSTRAINT "inventory_lots_raw_material_id_raw_materials_id_fk" FOREIGN KEY ("raw_material_id") REFERENCES "raw_materials"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "inventory_lots" ADD CONSTRAINT "inventory_lots_product_id_finished_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "finished_products"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "inventory_lots" ADD CONSTRAINT "inventory_lots_purchase_order_id_purchase_orders_id_fk" FOREIGN KEY ("purchase_order_id") REFERENCES "purchase_orders"("id") ON DELETE no action;

ALTER TABLE "inventory_transactions" ADD CONSTRAINT "inventory_transactions_lot_id_inventory_lots_id_fk" FOREIGN KEY ("lot_id") REFERENCES "inventory_lots"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "inventory_transactions" ADD CONSTRAINT "inventory_transactions_raw_material_id_raw_materials_id_fk" FOREIGN KEY ("raw_material_id") REFERENCES "raw_materials"("id") ON DELETE no action;
ALTER TABLE "inventory_transactions" ADD CONSTRAINT "inventory_transactions_product_id_finished_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "finished_products"("id") ON DELETE no action;

ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_sales_order_id_sales_orders_id_fk" FOREIGN KEY ("sales_order_id") REFERENCES "sales_orders"("id") ON DELETE no action;
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_bom_id_bill_of_materials_id_fk" FOREIGN KEY ("bom_id") REFERENCES "bill_of_materials"("id") ON DELETE no action;
ALTER TABLE "work_orders" ADD CONSTRAINT "work_orders_product_id_finished_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "finished_products"("id") ON DELETE restrict ON UPDATE no action;

ALTER TABLE "material_issues" ADD CONSTRAINT "material_issues_work_order_id_work_orders_id_fk" FOREIGN KEY ("work_order_id") REFERENCES "work_orders"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "material_issues" ADD CONSTRAINT "material_issues_lot_id_inventory_lots_id_fk" FOREIGN KEY ("lot_id") REFERENCES "inventory_lots"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "material_issues" ADD CONSTRAINT "material_issues_raw_material_id_raw_materials_id_fk" FOREIGN KEY ("raw_material_id") REFERENCES "raw_materials"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "material_issues" ADD CONSTRAINT "material_issues_bom_line_id_bom_lines_id_fk" FOREIGN KEY ("bom_line_id") REFERENCES "bom_lines"("id") ON DELETE no action;

ALTER TABLE "production_batches" ADD CONSTRAINT "production_batches_work_order_id_work_orders_id_fk" FOREIGN KEY ("work_order_id") REFERENCES "work_orders"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "production_batches" ADD CONSTRAINT "production_batches_product_id_finished_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "finished_products"("id") ON DELETE restrict ON UPDATE no action;

ALTER TABLE "quality_checks" ADD CONSTRAINT "quality_checks_batch_id_production_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "production_batches"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "chart_of_accounts" ADD CONSTRAINT "chart_of_accounts_parent_account_id_chart_of_accounts_id_fk" FOREIGN KEY ("parent_account_id") REFERENCES "chart_of_accounts"("id") ON DELETE no action;

ALTER TABLE "journal_entry_lines" ADD CONSTRAINT "journal_entry_lines_entry_id_journal_entries_id_fk" FOREIGN KEY ("entry_id") REFERENCES "journal_entries"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "journal_entry_lines" ADD CONSTRAINT "journal_entry_lines_account_id_chart_of_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "chart_of_accounts"("id") ON DELETE restrict ON UPDATE no action;

ALTER TABLE "cogs_calculations" ADD CONSTRAINT "cogs_calculations_batch_id_production_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "production_batches"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "cogs_calculations" ADD CONSTRAINT "cogs_calculations_work_order_id_work_orders_id_fk" FOREIGN KEY ("work_order_id") REFERENCES "work_orders"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "cogs_calculations" ADD CONSTRAINT "cogs_calculations_product_id_finished_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "finished_products"("id") ON DELETE restrict ON UPDATE no action;

ALTER TABLE "invoices" ADD CONSTRAINT "invoices_sales_order_id_sales_orders_id_fk" FOREIGN KEY ("sales_order_id") REFERENCES "sales_orders"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE restrict ON UPDATE no action;

ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_product_id_finished_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "finished_products"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_batch_id_production_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "production_batches"("id") ON DELETE no action;