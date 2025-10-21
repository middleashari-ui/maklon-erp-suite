// Export auth schema
export * from "./auth";

// Export ERP schema
export * from "./erp";

// Re-export commonly used imports from drizzle
export {
  pgTable,
  text,
  integer,
  numeric,
  timestamp,
  boolean,
  uuid,
  pgEnum,
  jsonb
} from "drizzle-orm/pg-core";