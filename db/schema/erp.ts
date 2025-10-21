import {
  pgTable,
  text,
  integer,
  numeric,
  timestamp,
  boolean,
  uuid,
  primaryKey,
  index,
  unique,
  pgEnum,
  jsonb,
} from "drizzle-orm/pg-core";

// Enums for ERP system
export const customerTypeEnum = pgEnum("customer_type", ["retail", "distributor", "wholesale", "individual"]);
export const supplierTypeEnum = pgEnum("supplier_type", ["raw_material", "packaging", "service", "logistics"]);
export const productTypeEnum = pgEnum("product_type", ["finished_goods", "raw_material", "packaging", "consumable"]);
export const materialCategoryEnum = pgEnum("material_category", ["active", "base", "additive", "preservative", "fragrance", "color", "packaging"]);
export const uomEnum = pgEnum("uom", ["kg", "g", "l", "ml", "pcs", "box", "carton"]);
export const orderStatusEnum = pgEnum("order_status", ["draft", "confirmed", "in_production", "ready", "shipped", "delivered", "cancelled"]);
export const productionStatusEnum = pgEnum("production_status", ["planned", "released", "in_progress", "completed", "cancelled"]);
export const qualityStatusEnum = pgEnum("quality_status", ["pending", "approved", "rejected", "quarantine"]);
export const paymentStatusEnum = pgEnum("payment_status", ["unpaid", "partial", "paid", "overdue"]);
export const inventoryTransactionEnum = pgEnum("inventory_transaction", ["receipt", "issue", "adjustment", "return", "transfer"]);

// Core Master Data Tables
export const customers = pgTable("customers", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(), // Customer code like CUST001
  name: text("name").notNull(),
  type: customerTypeEnum("type").notNull(),
  email: text("email").unique(),
  phone: text("phone"),
  address: text("address"),
  city: text("city"),
  province: text("province"),
  postalCode: text("postal_code"),
  country: text("country").default("Indonesia"),
  taxId: text("tax_id"), // NPWP
  contactPerson: text("contact_person"),
  contactPersonPhone: text("contact_person_phone"),
  creditLimit: numeric("credit_limit", { precision: 15, scale: 2 }).default("0"),
  paymentTerms: integer("payment_terms").default(30), // days
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  codeIdx: index("customers_code_idx").on(table.code),
  nameIdx: index("customers_name_idx").on(table.name),
}));

export const suppliers = pgTable("suppliers", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(), // Supplier code like SUP001
  name: text("name").notNull(),
  type: supplierTypeEnum("type").notNull(),
  email: text("email").unique(),
  phone: text("phone"),
  address: text("address"),
  city: text("city"),
  province: text("province"),
  postalCode: text("postal_code"),
  country: text("country").default("Indonesia"),
  taxId: text("tax_id"), // NPWP
  contactPerson: text("contact_person"),
  contactPersonPhone: text("contact_person_phone"),
  paymentTerms: integer("payment_terms").default(30), // days
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  codeIdx: index("suppliers_code_idx").on(table.code),
  nameIdx: index("suppliers_name_idx").on(table.name),
}));

export const rawMaterials = pgTable("raw_materials", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(), // RM001, RM002
  name: text("name").notNull(),
  description: text("description"),
  category: materialCategoryEnum("category").notNull(),
  baseUom: uomEnum("base_uom").notNull(),
  currentStock: numeric("current_stock", { precision: 15, scale: 3 }).default("0"),
  minStock: numeric("min_stock", { precision: 15, scale: 3 }).default("0"),
  maxStock: numeric("max_stock", { precision: 15, scale: 3 }),
  standardCost: numeric("standard_cost", { precision: 15, scale: 4 }).default("0"),
  averageCost: numeric("average_cost", { precision: 15, scale: 4 }).default("0"),
  lastPurchaseCost: numeric("last_purchase_cost", { precision: 15, scale: 4 }).default("0"),
  shelfLifeMonths: integer("shelf_life_months"),
  storageCondition: text("storage_condition"),
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  codeIdx: index("raw_materials_code_idx").on(table.code),
  nameIdx: index("raw_materials_name_idx").on(table.name),
  categoryIdx: index("raw_materials_category_idx").on(table.category),
}));

export const finishedProducts = pgTable("finished_products", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(), // FP001, FP002
  name: text("name").notNull(),
  description: text("description"),
  category: text("category"), // e.g., "skincare", "makeup", "haircare"
  baseUom: uomEnum("base_uom").notNull(),
  currentStock: numeric("current_stock", { precision: 15, scale: 3 }).default("0"),
  minStock: numeric("min_stock", { precision: 15, scale: 3 }).default("0"),
  maxStock: numeric("max_stock", { precision: 15, scale: 3 }),
  standardCost: numeric("standard_cost", { precision: 15, scale: 4 }).default("0"),
  averageCost: numeric("average_cost", { precision: 15, scale: 4 }).default("0"),
  sellingPrice: numeric("selling_price", { precision: 15, scale: 2 }).default("0"),
  shelfLifeMonths: integer("shelf_life_months"),
  storageCondition: text("storage_condition"),
  isActive: boolean("is_active").default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  codeIdx: index("finished_products_code_idx").on(table.code),
  nameIdx: index("finished_products_name_idx").on(table.name),
  categoryIdx: index("finished_products_category_idx").on(table.category),
}));

// Bill of Materials (BOM)
export const billOfMaterials = pgTable("bill_of_materials", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id").references(() => finishedProducts.id, { onDelete: "cascade" }).notNull(),
  version: text("version").notNull().default("1.0"),
  effectiveDate: timestamp("effective_date").defaultNow().notNull(),
  expiryDate: timestamp("expiry_date"),
  isActive: boolean("is_active").default(true),
  totalStandardCost: numeric("total_standard_cost", { precision: 15, scale: 4 }).default("0"),
  notes: text("notes"),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  productIdVersionIdx: unique("bom_product_version_idx").on(table.productId, table.version),
  productIdIdx: index("bom_product_idx").on(table.productId),
}));

export const bomLines = pgTable("bom_lines", {
  id: uuid("id").primaryKey().defaultRandom(),
  bomId: uuid("bom_id").references(() => billOfMaterials.id, { onDelete: "cascade" }).notNull(),
  rawMaterialId: uuid("raw_material_id").references(() => rawMaterials.id, { onDelete: "restrict" }).notNull(),
  quantity: numeric("quantity", { precision: 15, scale: 4 }).notNull(),
  uom: uomEnum("uom").notNull(),
  wastePercentage: numeric("waste_percentage", { precision: 5, scale: 2 }).default("0"),
  unitCost: numeric("unit_cost", { precision: 15, scale: 4 }).default("0"),
  totalCost: numeric("total_cost", { precision: 15, scale: 4 }).default("0"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  bomIdIdx: index("bom_lines_bom_idx").on(table.bomId),
  rawMaterialIdIdx: index("bom_lines_raw_material_idx").on(table.rawMaterialId),
}));

// Sales Orders
export const salesOrders = pgTable("sales_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderNumber: text("order_number").notNull().unique(),
  customerId: uuid("customer_id").references(() => customers.id, { onDelete: "restrict" }).notNull(),
  orderDate: timestamp("order_date").defaultNow().notNull(),
  deliveryDate: timestamp("delivery_date"),
  status: orderStatusEnum("status").default("draft").notNull(),
  subtotal: numeric("subtotal", { precision: 15, scale: 2 }).default("0"),
  taxAmount: numeric("tax_amount", { precision: 15, scale: 2 }).default("0"),
  totalAmount: numeric("total_amount", { precision: 15, scale: 2 }).default("0"),
  paymentStatus: paymentStatusEnum("payment_status").default("unpaid").notNull(),
  paymentTerms: integer("payment_terms").default(30),
  deliveryAddress: text("delivery_address"),
  notes: text("notes"),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  orderNumberIdx: unique("sales_orders_order_number_idx").on(table.orderNumber),
  customerIdIdx: index("sales_orders_customer_idx").on(table.customerId),
  orderDateIdx: index("sales_orders_order_date_idx").on(table.orderDate),
  statusIdx: index("sales_orders_status_idx").on(table.status),
}));

export const salesOrderLines = pgTable("sales_order_lines", {
  id: uuid("id").primaryKey().defaultRandom(),
  salesOrderId: uuid("sales_order_id").references(() => salesOrders.id, { onDelete: "cascade" }).notNull(),
  productId: uuid("product_id").references(() => finishedProducts.id, { onDelete: "restrict" }).notNull(),
  quantity: numeric("quantity", { precision: 15, scale: 3 }).notNull(),
  uom: uomEnum("uom").notNull(),
  unitPrice: numeric("unit_price", { precision: 15, scale: 2 }).notNull(),
  totalPrice: numeric("total_price", { precision: 15, scale: 2 }).notNull(),
  moq: numeric("moq", { precision: 15, scale: 3 }).notNull(), // Minimum Order Quantity
  deliveryDate: timestamp("delivery_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  salesOrderIdIdx: index("sales_order_lines_order_idx").on(table.salesOrderId),
  productIdIdx: index("sales_order_lines_product_idx").on(table.productId),
}));

// Minimum Order Quantities
export const productMoqs = pgTable("product_moqs", {
  id: uuid("id").primaryKey().defaultRandom(),
  productId: uuid("product_id").references(() => finishedProducts.id, { onDelete: "cascade" }).notNull(),
  customerId: uuid("customer_id").references(() => customers.id, { onDelete: "cascade" }), // null = default MOQ
  minQuantity: numeric("min_quantity", { precision: 15, scale: 3 }).notNull(),
  uom: uomEnum("uom").notNull(),
  effectiveDate: timestamp("effective_date").defaultNow().notNull(),
  expiryDate: timestamp("expiry_date"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  productCustomerIdx: unique("product_moqs_product_customer_idx").on(table.productId, table.customerId),
  productIdIdx: index("product_moqs_product_idx").on(table.productId),
  customerIdIdx: index("product_moqs_customer_idx").on(table.customerId),
}));

// Purchase Orders
export const purchaseOrders = pgTable("purchase_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderNumber: text("order_number").notNull().unique(),
  supplierId: uuid("supplier_id").references(() => suppliers.id, { onDelete: "restrict" }).notNull(),
  orderDate: timestamp("order_date").defaultNow().notNull(),
  expectedDeliveryDate: timestamp("expected_delivery_date"),
  status: orderStatusEnum("status").default("draft").notNull(),
  subtotal: numeric("subtotal", { precision: 15, scale: 2 }).default("0"),
  taxAmount: numeric("tax_amount", { precision: 15, scale: 2 }).default("0"),
  totalAmount: numeric("total_amount", { precision: 15, scale: 2 }).default("0"),
  paymentStatus: paymentStatusEnum("payment_status").default("unpaid").notNull(),
  paymentTerms: integer("payment_terms").default(30),
  deliveryAddress: text("delivery_address"),
  notes: text("notes"),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  orderNumberIdx: unique("purchase_orders_order_number_idx").on(table.orderNumber),
  supplierIdIdx: index("purchase_orders_supplier_idx").on(table.supplierId),
  orderDateIdx: index("purchase_orders_order_date_idx").on(table.orderDate),
  statusIdx: index("purchase_orders_status_idx").on(table.status),
}));

export const purchaseOrderLines = pgTable("purchase_order_lines", {
  id: uuid("id").primaryKey().defaultRandom(),
  purchaseOrderId: uuid("purchase_order_id").references(() => purchaseOrders.id, { onDelete: "cascade" }).notNull(),
  rawMaterialId: uuid("raw_material_id").references(() => rawMaterials.id, { onDelete: "restrict" }).notNull(),
  quantity: numeric("quantity", { precision: 15, scale: 3 }).notNull(),
  uom: uomEnum("uom").notNull(),
  unitPrice: numeric("unit_price", { precision: 15, scale: 4 }).notNull(),
  totalPrice: numeric("total_price", { precision: 15, scale: 2 }).notNull(),
  expectedDeliveryDate: timestamp("expected_delivery_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  purchaseOrderIdIdx: index("purchase_order_lines_order_idx").on(table.purchaseOrderId),
  rawMaterialIdIdx: index("purchase_order_lines_raw_material_idx").on(table.rawMaterialId),
}));

// Inventory Management with FIFO and Batch Tracking
export const inventoryLots = pgTable("inventory_lots", {
  id: uuid("id").primaryKey().defaultRandom(),
  lotNumber: text("lot_number").notNull().unique(),
  rawMaterialId: uuid("raw_material_id").references(() => rawMaterials.id, { onDelete: "restrict" }),
  productId: uuid("product_id").references(() => finishedProducts.id, { onDelete: "restrict" }),
  purchaseOrderId: uuid("purchase_order_id").references(() => purchaseOrders.id),
  workOrderId: uuid("work_order_id"), // Reference to work order when produced
  batchNumber: text("batch_number"), // Manufacturing batch number
  initialQuantity: numeric("initial_quantity", { precision: 15, scale: 3 }).notNull(),
  currentQuantity: numeric("current_quantity", { precision: 15, scale: 3 }).notNull(),
  uom: uomEnum("uom").notNull(),
  unitCost: numeric("unit_cost", { precision: 15, scale: 4 }).notNull(),
  manufactureDate: timestamp("manufacture_date"),
  expiryDate: timestamp("expiry_date"),
  receivedDate: timestamp("received_date").defaultNow().notNull(),
  location: text("location"), // Warehouse location
  status: text("status").default("available"), // available, reserved, quarantine, expired
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  lotNumberIdx: unique("inventory_lots_lot_number_idx").on(table.lotNumber),
  rawMaterialIdIdx: index("inventory_lots_raw_material_idx").on(table.rawMaterialId),
  productIdIdx: index("inventory_lots_product_idx").on(table.productId),
  batchNumberIdx: index("inventory_lots_batch_number_idx").on(table.batchNumber),
  expiryDateIdx: index("inventory_lots_expiry_date_idx").on(table.expiryDate),
}));

export const inventoryTransactions = pgTable("inventory_transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  transactionNumber: text("transaction_number").notNull().unique(),
  transactionType: inventoryTransactionEnum("transaction_type").notNull(),
  lotId: uuid("lot_id").references(() => inventoryLots.id, { onDelete: "restrict" }).notNull(),
  rawMaterialId: uuid("raw_material_id").references(() => rawMaterials.id),
  productId: uuid("product_id").references(() => finishedProducts.id),
  referenceId: uuid("reference_id"), // Reference to PO, WO, etc.
  referenceType: text("reference_type"), // 'purchase_order', 'work_order', 'adjustment', etc.
  quantity: numeric("quantity", { precision: 15, scale: 3 }).notNull(),
  uom: uomEnum("uom").notNull(),
  unitCost: numeric("unit_cost", { precision: 15, scale: 4 }).default("0"),
  totalCost: numeric("total_cost", { precision: 15, scale: 2 }).default("0"),
  balanceAfter: numeric("balance_after", { precision: 15, scale: 3 }).notNull(),
  transactionDate: timestamp("transaction_date").defaultNow().notNull(),
  location: text("location"),
  reason: text("reason"),
  notes: text("notes"),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  transactionNumberIdx: unique("inventory_transactions_transaction_number_idx").on(table.transactionNumber),
  lotIdIdx: index("inventory_transactions_lot_idx").on(table.lotId),
  transactionDateIdx: index("inventory_transactions_date_idx").on(table.transactionDate),
  transactionTypeIdx: index("inventory_transactions_type_idx").on(table.transactionType),
}));

// Manufacturing and Work Orders
export const workOrders = pgTable("work_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderNumber: text("order_number").notNull().unique(),
  salesOrderId: uuid("sales_order_id").references(() => salesOrders.id),
  bomId: uuid("bom_id").references(() => billOfMaterials.id).notNull(),
  productId: uuid("product_id").references(() => finishedProducts.id, { onDelete: "restrict" }).notNull(),
  plannedQuantity: numeric("planned_quantity", { precision: 15, scale: 3 }).notNull(),
  uom: uomEnum("uom").notNull(),
  producedQuantity: numeric("produced_quantity", { precision: 15, scale: 3 }).default("0"),
  batchNumber: text("batch_number"),
  status: productionStatusEnum("status").default("planned").notNull(),
  qualityStatus: qualityStatusEnum("quality_status").default("pending").notNull(),
  plannedStartDate: timestamp("planned_start_date"),
  actualStartDate: timestamp("actual_start_date"),
  plannedEndDate: timestamp("planned_end_date"),
  actualEndDate: timestamp("actual_end_date"),
  materialCost: numeric("material_cost", { precision: 15, scale: 2 }).default("0"),
  laborCost: numeric("labor_cost", { precision: 15, scale: 2 }).default("0"),
  overheadCost: numeric("overhead_cost", { precision: 15, scale: 2 }).default("0"),
  totalCost: numeric("total_cost", { precision: 15, scale: 2 }).default("0"),
  unitCost: numeric("unit_cost", { precision: 15, scale: 4 }).default("0"),
  notes: text("notes"),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  orderNumberIdx: unique("work_orders_order_number_idx").on(table.orderNumber),
  salesOrderIdIdx: index("work_orders_sales_order_idx").on(table.salesOrderId),
  productIdIdx: index("work_orders_product_idx").on(table.productId),
  batchNumberIdx: index("work_orders_batch_number_idx").on(table.batchNumber),
  statusIdx: index("work_orders_status_idx").on(table.status),
}));

export const materialIssues = pgTable("material_issues", {
  id: uuid("id").primaryKey().defaultRandom(),
  issueNumber: text("issue_number").notNull().unique(),
  workOrderId: uuid("work_order_id").references(() => workOrders.id, { onDelete: "cascade" }).notNull(),
  lotId: uuid("lot_id").references(() => inventoryLots.id, { onDelete: "restrict" }).notNull(),
  rawMaterialId: uuid("raw_material_id").references(() => rawMaterials.id, { onDelete: "restrict" }).notNull(),
  bomLineId: uuid("bom_line_id").references(() => bomLines.id),
  issuedQuantity: numeric("issued_quantity", { precision: 15, scale: 4 }).notNull(),
  uom: uomEnum("uom").notNull(),
  unitCost: numeric("unit_cost", { precision: 15, scale: 4 }).notNull(),
  totalCost: numeric("total_cost", { precision: 15, scale: 2 }).notNull(),
  issuedDate: timestamp("issued_date").defaultNow().notNull(),
  issuedBy: uuid("issued_by"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  issueNumberIdx: unique("material_issues_issue_number_idx").on(table.issueNumber),
  workOrderIdIdx: index("material_issues_work_order_idx").on(table.workOrderId),
  lotIdIdx: index("material_issues_lot_idx").on(table.lotId),
  issuedDateIdx: index("material_issues_issued_date_idx").on(table.issuedDate),
}));

export const productionBatches = pgTable("production_batches", {
  id: uuid("id").primaryKey().defaultRandom(),
  batchNumber: text("batch_number").notNull().unique(),
  workOrderId: uuid("work_order_id").references(() => workOrders.id, { onDelete: "cascade" }).notNull(),
  productId: uuid("product_id").references(() => finishedProducts.id, { onDelete: "restrict" }).notNull(),
  quantity: numeric("quantity", { precision: 15, scale: 3 }).notNull(),
  uom: uomEnum("uom").notNull(),
  manufactureDate: timestamp("manufacture_date").defaultNow().notNull(),
  expiryDate: timestamp("expiry_date"),
  status: qualityStatusEnum("status").default("pending").notNull(),
  qualityCheckedBy: uuid("quality_checked_by"),
  qualityCheckDate: timestamp("quality_check_date"),
  qualityNotes: text("quality_notes"),
  lotNumber: text("lot_number"), // Final product lot number
  notes: text("notes"),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  batchNumberIdx: unique("production_batches_batch_number_idx").on(table.batchNumber),
  workOrderIdIdx: index("production_batches_work_order_idx").on(table.workOrderId),
  productIdIdx: index("production_batches_product_idx").on(table.productId),
  manufactureDateIdx: index("production_batches_manufacture_date_idx").on(table.manufactureDate),
}));

// Quality Control
export const qualityChecks = pgTable("quality_checks", {
  id: uuid("id").primaryKey().defaultRandom(),
  checkNumber: text("check_number").notNull().unique(),
  batchId: uuid("batch_id").references(() => productionBatches.id, { onDelete: "cascade" }).notNull(),
  checkType: text("check_type").notNull(), // 'incoming', 'in_process', 'final'
  checkDate: timestamp("check_date").defaultNow().notNull(),
  status: qualityStatusEnum("status").default("pending").notNull(),
  checkedBy: uuid("checked_by"),
  specifications: jsonb("specifications"), // QC parameters and expected values
  results: jsonb("results"), // Actual results
  passed: boolean("passed"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  checkNumberIdx: unique("quality_checks_check_number_idx").on(table.checkNumber),
  batchIdIdx: index("quality_checks_batch_idx").on(table.batchId),
  checkDateIdx: index("quality_checks_date_idx").on(table.checkDate),
}));

// Financial Management
export const chartOfAccounts = pgTable("chart_of_accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  accountNumber: text("account_number").notNull().unique(),
  accountName: text("account_name").notNull(),
  accountType: text("account_type").notNull(), // 'asset', 'liability', 'equity', 'revenue', 'expense'
  parentAccountId: uuid("parent_account_id").references(() => chartOfAccounts.id),
  level: integer("level").notNull().default(1),
  isActive: boolean("is_active").default(true),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  accountNumberIdx: unique("chart_of_accounts_number_idx").on(table.accountNumber),
  parentAccountIdIdx: index("chart_of_accounts_parent_idx").on(table.parentAccountId),
  accountTypeIdx: index("chart_of_accounts_type_idx").on(table.accountType),
}));

export const journalEntries = pgTable("journal_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  entryNumber: text("entry_number").notNull().unique(),
  entryDate: timestamp("entry_date").defaultNow().notNull(),
  description: text("description").notNull(),
  referenceType: text("reference_type"), // 'sales_order', 'work_order', 'adjustment', etc.
  referenceId: uuid("reference_id"),
  totalDebit: numeric("total_debit", { precision: 15, scale: 2 }).notNull(),
  totalCredit: numeric("total_credit", { precision: 15, scale: 2 }).notNull(),
  status: text("status").default("posted").notNull(), // 'draft', 'posted', 'reversed'
  postedBy: uuid("posted_by"),
  postedDate: timestamp("posted_date"),
  notes: text("notes"),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  entryNumberIdx: unique("journal_entries_entry_number_idx").on(table.entryNumber),
  entryDateIdx: index("journal_entries_date_idx").on(table.entryDate),
  referenceTypeIdx: index("journal_entries_reference_type_idx").on(table.referenceType),
}));

export const journalEntryLines = pgTable("journal_entry_lines", {
  id: uuid("id").primaryKey().defaultRandom(),
  entryId: uuid("entry_id").references(() => journalEntries.id, { onDelete: "cascade" }).notNull(),
  accountId: uuid("account_id").references(() => chartOfAccounts.id, { onDelete: "restrict" }).notNull(),
  debitAmount: numeric("debit_amount", { precision: 15, scale: 2 }).default("0"),
  creditAmount: numeric("credit_amount", { precision: 15, scale: 2 }).default("0"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  entryIdIdx: index("journal_entry_lines_entry_idx").on(table.entryId),
  accountIdIdx: index("journal_entry_lines_account_idx").on(table.accountId),
}));

// COGS Calculation and Tracking
export const cogsCalculations = pgTable("cogs_calculations", {
  id: uuid("id").primaryKey().defaultRandom(),
  batchId: uuid("batch_id").references(() => productionBatches.id, { onDelete: "cascade" }).notNull(),
  workOrderId: uuid("work_order_id").references(() => workOrders.id, { onDelete: "cascade" }).notNull(),
  productId: uuid("product_id").references(() => finishedProducts.id, { onDelete: "restrict" }).notNull(),
  batchQuantity: numeric("batch_quantity", { precision: 15, scale: 3 }).notNull(),
  materialCost: numeric("material_cost", { precision: 15, scale: 2 }).notNull(),
  laborCost: numeric("labor_cost", { precision: 15, scale: 2 }).notNull(),
  overheadCost: numeric("overhead_cost", { precision: 15, scale: 2 }).notNull(),
  totalCost: numeric("total_cost", { precision: 15, scale: 2 }).notNull(),
  unitCost: numeric("unit_cost", { precision: 15, scale: 4 }).notNull(),
  calculationDate: timestamp("calculation_date").defaultNow().notNull(),
  notes: text("notes"),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  batchIdIdx: unique("cogs_calculations_batch_idx").on(table.batchId),
  workOrderIdIdx: index("cogs_calculations_work_order_idx").on(table.workOrderId),
  productIdIdx: index("cogs_calculations_product_idx").on(table.productId),
  calculationDateIdx: index("cogs_calculations_date_idx").on(table.calculationDate),
}));

// Invoices and Accounts Receivable
export const invoices = pgTable("invoices", {
  id: uuid("id").primaryKey().defaultRandom(),
  invoiceNumber: text("invoice_number").notNull().unique(),
  salesOrderId: uuid("sales_order_id").references(() => salesOrders.id, { onDelete: "restrict" }).notNull(),
  customerId: uuid("customer_id").references(() => customers.id, { onDelete: "restrict" }).notNull(),
  invoiceDate: timestamp("invoice_date").defaultNow().notNull(),
  dueDate: timestamp("due_date").notNull(),
  subtotal: numeric("subtotal", { precision: 15, scale: 2 }).default("0"),
  taxAmount: numeric("tax_amount", { precision: 15, scale: 2 }).default("0"),
  totalAmount: numeric("total_amount", { precision: 15, scale: 2 }).default("0"),
  paidAmount: numeric("paid_amount", { precision: 15, scale: 2 }).default("0"),
  balanceAmount: numeric("balance_amount", { precision: 15, scale: 2 }).default("0"),
  status: paymentStatusEnum("status").default("unpaid").notNull(),
  notes: text("notes"),
  createdBy: uuid("created_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  invoiceNumberIdx: unique("invoices_invoice_number_idx").on(table.invoiceNumber),
  salesOrderIdIdx: index("invoices_sales_order_idx").on(table.salesOrderId),
  customerIdIdx: index("invoices_customer_idx").on(table.customerId),
  invoiceDateIdx: index("invoices_date_idx").on(table.invoiceDate),
  dueDateIdx: index("invoices_due_date_idx").on(table.dueDate),
}));

export const invoiceLines = pgTable("invoice_lines", {
  id: uuid("id").primaryKey().defaultRandom(),
  invoiceId: uuid("invoice_id").references(() => invoices.id, { onDelete: "cascade" }).notNull(),
  productId: uuid("product_id").references(() => finishedProducts.id, { onDelete: "restrict" }).notNull(),
  batchId: uuid("batch_id").references(() => productionBatches.id),
  quantity: numeric("quantity", { precision: 15, scale: 3 }).notNull(),
  uom: uomEnum("uom").notNull(),
  unitPrice: numeric("unit_price", { precision: 15, scale: 2 }).notNull(),
  totalPrice: numeric("total_price", { precision: 15, scale: 2 }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  invoiceIdIdx: index("invoice_lines_invoice_idx").on(table.invoiceId),
  productIdIdx: index("invoice_lines_product_idx").on(table.productId),
  batchIdIdx: index("invoice_lines_batch_idx").on(table.batchId),
}));

// System Configuration and Sequences
export const sequences = pgTable("sequences", {
  id: uuid("id").primaryKey().defaultRandom(),
  sequenceName: text("sequence_name").notNull().unique(),
  prefix: text("prefix").notNull(),
  currentNumber: integer("current_number").notNull().default(1),
  padding: integer("padding").default(4),
  separator: text("separator").default("-"),
  isActive: boolean("is_active").default(true),
  lastUpdated: timestamp("last_updated").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => ({
  sequenceNameIdx: unique("sequences_name_idx").on(table.sequenceName),
}));