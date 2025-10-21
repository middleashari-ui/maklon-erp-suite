import { NextRequest, NextResponse } from "next/server"
import { db } from "@/db"
import { salesOrders, salesOrderLines, customers, finishedProducts } from "@/db/schema"
import { eq, and, ilike, desc, gte, lte } from "drizzle-orm"
import { salesOrderCreateSchema, salesOrderQuerySchema } from "@/lib/validations/sales"
import { generateSequenceNumber } from "@/db/utils/sequences"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = salesOrderQuerySchema.parse(Object.fromEntries(searchParams))

    const offset = (query.page - 1) * query.limit

    let whereConditions = []

    if (query.search) {
      whereConditions.push(
        ilike(salesOrders.orderNumber, `%${query.search}%`)
      )
    }

    if (query.status) {
      whereConditions.push(eq(salesOrders.status, query.status))
    }

    if (query.paymentStatus) {
      whereConditions.push(eq(salesOrders.paymentStatus, query.paymentStatus))
    }

    if (query.customerId) {
      whereConditions.push(eq(salesOrders.customerId, query.customerId))
    }

    if (query.startDate) {
      whereConditions.push(gte(salesOrders.orderDate, new Date(query.startDate)))
    }

    if (query.endDate) {
      whereConditions.push(lte(salesOrders.orderDate, new Date(query.endDate)))
    }

    const whereClause = whereConditions.length > 0
      ? and(...whereConditions)
      : undefined

    const [orderData, totalCount] = await Promise.all([
      db
        .select({
          id: salesOrders.id,
          orderNumber: salesOrders.orderNumber,
          customerId: salesOrders.customerId,
          customerName: customers.name,
          customerCode: customers.code,
          orderDate: salesOrders.orderDate,
          deliveryDate: salesOrders.deliveryDate,
          status: salesOrders.status,
          paymentStatus: salesOrders.paymentStatus,
          subtotal: salesOrders.subtotal,
          taxAmount: salesOrders.taxAmount,
          totalAmount: salesOrders.totalAmount,
          paymentTerms: salesOrders.paymentTerms,
          notes: salesOrders.notes,
          createdAt: salesOrders.createdAt,
          updatedAt: salesOrders.updatedAt,
        })
        .from(salesOrders)
        .leftJoin(customers, eq(salesOrders.customerId, customers.id))
        .where(whereClause)
        .orderBy(desc(salesOrders.orderDate))
        .limit(query.limit)
        .offset(offset),
      db
        .select({ count: salesOrders.id })
        .from(salesOrders)
        .where(whereClause)
        .then(result => result.length)
    ])

    // Get item count for each order
    const orderIds = orderData.map(order => order.id)
    const itemCounts = orderIds.length > 0
      ? await db
          .select({
            salesOrderId: salesOrderLines.salesOrderId,
            itemCount: salesOrderLines.id, // This will be counted
          })
          .from(salesOrderLines)
          .where(
            // @ts-ignore
            eq(salesOrderLines.salesOrderId, orderIds)
          )
          .groupBy(salesOrderLines.salesOrderId)
      : []

    const itemCountMap = new Map(
      itemCounts.map(item => [item.salesOrderId, item.itemCount])
    )

    const ordersWithItems = orderData.map(order => ({
      ...order,
      items: itemCountMap.get(order.id) || 0,
    }))

    return NextResponse.json({
      data: ordersWithItems,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: totalCount,
        pages: Math.ceil(totalCount / query.limit)
      }
    })
  } catch (error) {
    console.error("Error fetching sales orders:", error)
    return NextResponse.json(
      { error: "Failed to fetch sales orders" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = salesOrderCreateSchema.parse(body)

    // Generate order number
    const orderNumber = await generateSequenceNumber('sales_order')

    // Calculate totals
    const subtotal = validatedData.items.reduce(
      (sum, item) => sum + (item.quantity * item.unitPrice),
      0
    )
    const taxAmount = subtotal * 0.11 // 11% tax
    const totalAmount = subtotal + taxAmount

    const [newOrder] = await db.transaction(async (tx) => {
      // Create sales order
      const [order] = await tx
        .insert(salesOrders)
        .values({
          orderNumber,
          customerId: validatedData.customerId,
          orderDate: new Date(validatedData.orderDate),
          deliveryDate: validatedData.deliveryDate ? new Date(validatedData.deliveryDate) : null,
          status: 'draft',
          subtotal: subtotal.toString(),
          taxAmount: taxAmount.toString(),
          totalAmount: totalAmount.toString(),
          paymentStatus: 'unpaid',
          paymentTerms: validatedData.paymentTerms,
          deliveryAddress: validatedData.deliveryAddress,
          notes: validatedData.notes,
          createdAt: new Date(),
          updatedAt: new Date(),
        })
        .returning()

      // Create sales order lines
      const orderLines = await tx
        .insert(salesOrderLines)
        .values(
          validatedData.items.map((item, index) => ({
            salesOrderId: order.id,
            productId: item.productId,
            quantity: item.quantity.toString(),
            unitPrice: item.unitPrice.toString(),
            totalPrice: (item.quantity * item.unitPrice).toString(),
            moq: 0, // Will be updated with actual MOQ from product MOQ table
            deliveryDate: item.deliveryDate ? new Date(item.deliveryDate) : null,
            notes: item.notes,
            createdAt: new Date(),
            updatedAt: new Date(),
          }))
        )
        .returning()

      return [order, orderLines]
    })

    return NextResponse.json(newOrder[0], { status: 201 })
  } catch (error) {
    console.error("Error creating sales order:", error)
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: "Invalid input data", details: error },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: "Failed to create sales order" },
      { status: 500 }
    )
  }
}