import { z } from "zod"

// Customer validation schemas
export const customerCreateSchema = z.object({
  code: z.string().min(1, "Customer code is required"),
  name: z.string().min(1, "Customer name is required"),
  type: z.enum(["retail", "distributor", "wholesale", "individual"], {
    errorMap: () => ({ message: "Invalid customer type" })
  }),
  email: z.string().email("Invalid email format").optional().or(z.literal("")),
  phone: z.string().min(1, "Phone number is required"),
  address: z.string().optional(),
  city: z.string().optional(),
  province: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().default("Indonesia"),
  taxId: z.string().optional(),
  contactPerson: z.string().optional(),
  contactPersonPhone: z.string().optional(),
  creditLimit: z.string().transform((val) => parseFloat(val) || 0),
  paymentTerms: z.string().transform((val) => parseInt(val) || 30),
  isActive: z.boolean().default(true),
  notes: z.string().optional(),
})

export const customerUpdateSchema = customerCreateSchema.partial()

export const customerQuerySchema = z.object({
  page: z.string().transform((val) => parseInt(val) || 1),
  limit: z.string().transform((val) => parseInt(val) || 10),
  search: z.string().optional(),
  type: z.enum(["retail", "distributor", "wholesale", "individual"]).optional(),
  isActive: z.enum(["true", "false"]).transform((val) => val === "true").optional(),
})

// Sales Order validation schemas
export const salesOrderCreateSchema = z.object({
  customerId: z.string().uuid("Invalid customer ID"),
  orderDate: z.string().datetime("Invalid order date"),
  deliveryDate: z.string().datetime("Invalid delivery date").optional(),
  paymentTerms: z.number().int().min(0).default(30),
  deliveryAddress: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(z.object({
    productId: z.string().uuid("Invalid product ID"),
    quantity: z.number().positive("Quantity must be positive"),
    unitPrice: z.number().positive("Unit price must be positive"),
    deliveryDate: z.string().datetime().optional(),
    notes: z.string().optional(),
  })).min(1, "At least one item is required"),
})

export const salesOrderUpdateSchema = salesOrderCreateSchema.partial()

export const salesOrderQuerySchema = z.object({
  page: z.string().transform((val) => parseInt(val) || 1),
  limit: z.string().transform((val) => parseInt(val) || 10),
  search: z.string().optional(),
  status: z.enum(["draft", "confirmed", "in_production", "ready", "shipped", "delivered", "cancelled"]).optional(),
  paymentStatus: z.enum(["unpaid", "partial", "paid", "overdue"]).optional(),
  customerId: z.string().uuid().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
})

// Product validation schemas
export const productCreateSchema = z.object({
  code: z.string().min(1, "Product code is required"),
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional(),
  category: z.string().optional(),
  baseUom: z.enum(["kg", "g", "l", "ml", "pcs", "box", "carton"], {
    errorMap: () => ({ message: "Invalid unit of measurement" })
  }),
  sellingPrice: z.string().transform((val) => parseFloat(val) || 0),
  shelfLifeMonths: z.number().int().positive().optional(),
  storageCondition: z.string().optional(),
  isActive: z.boolean().default(true),
  notes: z.string().optional(),
})

export const productUpdateSchema = productCreateSchema.partial()

export const productQuerySchema = z.object({
  page: z.string().transform((val) => parseInt(val) || 1),
  limit: z.string().transform((val) => parseInt(val) || 10),
  search: z.string().optional(),
  category: z.string().optional(),
  isActive: z.enum(["true", "false"]).transform((val) => val === "true").optional(),
})

// BOM validation schemas
export const bomCreateSchema = z.object({
  productId: z.string().uuid("Invalid product ID"),
  version: z.string().min(1, "Version is required"),
  effectiveDate: z.string().datetime("Invalid effective date"),
  expiryDate: z.string().datetime().optional(),
  isActive: z.boolean().default(true),
  notes: z.string().optional(),
  lines: z.array(z.object({
    rawMaterialId: z.string().uuid("Invalid raw material ID"),
    quantity: z.number().positive("Quantity must be positive"),
    uom: z.enum(["kg", "g", "l", "ml", "pcs", "box", "carton"]),
    wastePercentage: z.number().min(0).max(100).default(0),
    notes: z.string().optional(),
  })).min(1, "At least one BOM line is required"),
})

export const bomUpdateSchema = bomCreateSchema.partial()

export const bomQuerySchema = z.object({
  page: z.string().transform((val) => parseInt(val) || 1),
  limit: z.string().transform((val) => parseInt(val) || 10),
  productId: z.string().uuid().optional(),
  isActive: z.enum(["true", "false"]).transform((val) => val === "true").optional(),
})

// MOQ validation schemas
export const moqCreateSchema = z.object({
  productId: z.string().uuid("Invalid product ID"),
  customerId: z.string().uuid().optional(),
  minQuantity: z.number().positive("Minimum quantity must be positive"),
  uom: z.enum(["kg", "g", "l", "ml", "pcs", "box", "carton"]),
  effectiveDate: z.string().datetime("Invalid effective date"),
  expiryDate: z.string().datetime().optional(),
  isActive: z.boolean().default(true),
})

export const moqUpdateSchema = moqCreateSchema.partial()

export const moqQuerySchema = z.object({
  page: z.string().transform((val) => parseInt(val) || 1),
  limit: z.string().transform((val) => parseInt(val) || 10),
  productId: z.string().uuid().optional(),
  customerId: z.string().uuid().optional(),
  isActive: z.enum(["true", "false"]).transform((val) => val === "true").optional(),
})

// Export types
export type CustomerCreateInput = z.infer<typeof customerCreateSchema>
export type CustomerUpdateInput = z.infer<typeof customerUpdateSchema>
export type CustomerQueryInput = z.infer<typeof customerQuerySchema>

export type SalesOrderCreateInput = z.infer<typeof salesOrderCreateSchema>
export type SalesOrderUpdateInput = z.infer<typeof salesOrderUpdateSchema>
export type SalesOrderQueryInput = z.infer<typeof salesOrderQuerySchema>

export type ProductCreateInput = z.infer<typeof productCreateSchema>
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>
export type ProductQueryInput = z.infer<typeof productQuerySchema>

export type BOMCreateInput = z.infer<typeof bomCreateSchema>
export type BOMUpdateInput = z.infer<typeof bomUpdateSchema>
export type BOMQueryInput = z.infer<typeof bomQuerySchema>

export type MOQCreateInput = z.infer<typeof moqCreateSchema>
export type MOQUpdateInput = z.infer<typeof moqUpdateSchema>
export type MOQQueryInput = z.infer<typeof moqQuerySchema>