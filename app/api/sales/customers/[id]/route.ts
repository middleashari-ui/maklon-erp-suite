import { NextRequest, NextResponse } from "next/server"
import { db } from "@/db"
import { customers, salesOrders } from "@/db/schema"
import { eq, and, desc } from "drizzle-orm"
import { customerUpdateSchema } from "@/lib/validations/sales"

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const customerId = params.id

    const [customer, customerOrders] = await Promise.all([
      db
        .select()
        .from(customers)
        .where(eq(customers.id, customerId))
        .limit(1),
      db
        .select({
          id: salesOrders.id,
          orderNumber: salesOrders.orderNumber,
          orderDate: salesOrders.orderDate,
          status: salesOrders.status,
          paymentStatus: salesOrders.paymentStatus,
          totalAmount: salesOrders.totalAmount,
        })
        .from(salesOrders)
        .where(eq(salesOrders.customerId, customerId))
        .orderBy(desc(salesOrders.orderDate))
        .limit(10)
    ])

    if (customer.length === 0) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      customer: customer[0],
      recentOrders: customerOrders,
    })
  } catch (error) {
    console.error("Error fetching customer:", error)
    return NextResponse.json(
      { error: "Failed to fetch customer" },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const customerId = params.id
    const body = await request.json()
    const validatedData = customerUpdateSchema.parse(body)

    // Check if customer exists
    const existingCustomer = await db
      .select()
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1)

    if (existingCustomer.length === 0) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      )
    }

    // If updating code, check if it's already taken by another customer
    if (validatedData.code && validatedData.code !== existingCustomer[0].code) {
      const codeExists = await db
        .select()
        .from(customers)
        .where(and(
          eq(customers.code, validatedData.code),
          // @ts-ignore
          eq(customers.id, customerId) // Not equal to current customer
        ))
        .limit(1)

      if (codeExists.length > 0) {
        return NextResponse.json(
          { error: "Customer with this code already exists" },
          { status: 400 }
        )
      }
    }

    const [updatedCustomer] = await db
      .update(customers)
      .set({
        ...validatedData,
        updatedAt: new Date(),
      })
      .where(eq(customers.id, customerId))
      .returning()

    return NextResponse.json(updatedCustomer)
  } catch (error) {
    console.error("Error updating customer:", error)
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: "Invalid input data", details: error },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: "Failed to update customer" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const customerId = params.id

    // Check if customer exists
    const existingCustomer = await db
      .select()
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1)

    if (existingCustomer.length === 0) {
      return NextResponse.json(
        { error: "Customer not found" },
        { status: 404 }
      )
    }

    // Check if customer has any orders
    const customerOrders = await db
      .select()
      .from(salesOrders)
      .where(eq(salesOrders.customerId, customerId))
      .limit(1)

    if (customerOrders.length > 0) {
      return NextResponse.json(
        { error: "Cannot delete customer with existing orders. Consider deactivating instead." },
        { status: 400 }
      )
    }

    await db
      .delete(customers)
      .where(eq(customers.id, customerId))

    return NextResponse.json(
      { message: "Customer deleted successfully" },
      { status: 200 }
    )
  } catch (error) {
    console.error("Error deleting customer:", error)
    return NextResponse.json(
      { error: "Failed to delete customer" },
      { status: 500 }
    )
  }
}