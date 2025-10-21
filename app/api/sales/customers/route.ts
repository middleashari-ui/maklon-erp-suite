import { NextRequest, NextResponse } from "next/server"
import { db } from "@/db"
import { customers } from "@/db/schema"
import { eq, and, ilike, desc } from "drizzle-orm"
import { customerCreateSchema, customerQuerySchema } from "@/lib/validations/sales"
import { generateSequenceNumber } from "@/db/utils/sequences"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = customerQuerySchema.parse(Object.fromEntries(searchParams))

    const offset = (query.page - 1) * query.limit

    let whereConditions = []

    if (query.search) {
      whereConditions.push(
        ilike(customers.name, `%${query.search}%`)
      )
    }

    if (query.type) {
      whereConditions.push(eq(customers.type, query.type))
    }

    if (query.isActive !== undefined) {
      whereConditions.push(eq(customers.isActive, query.isActive))
    }

    const whereClause = whereConditions.length > 0
      ? and(...whereConditions)
      : undefined

    const [customerData, totalCount] = await Promise.all([
      db
        .select()
        .from(customers)
        .where(whereClause)
        .orderBy(desc(customers.createdAt))
        .limit(query.limit)
        .offset(offset),
      db
        .select({ count: customers.id })
        .from(customers)
        .where(whereClause)
        .then(result => result.length)
    ])

    return NextResponse.json({
      data: customerData,
      pagination: {
        page: query.page,
        limit: query.limit,
        total: totalCount,
        pages: Math.ceil(totalCount / query.limit)
      }
    })
  } catch (error) {
    console.error("Error fetching customers:", error)
    return NextResponse.json(
      { error: "Failed to fetch customers" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = customerCreateSchema.parse(body)

    // Check if customer code already exists
    const existingCustomer = await db
      .select()
      .from(customers)
      .where(eq(customers.code, validatedData.code))
      .limit(1)

    if (existingCustomer.length > 0) {
      return NextResponse.json(
        { error: "Customer with this code already exists" },
        { status: 400 }
      )
    }

    // Generate customer code if not provided
    let customerCode = validatedData.code
    if (!customerCode) {
      customerCode = await generateSequenceNumber('customer')
    }

    const [newCustomer] = await db
      .insert(customers)
      .values({
        ...validatedData,
        code: customerCode,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()

    return NextResponse.json(newCustomer, { status: 201 })
  } catch (error) {
    console.error("Error creating customer:", error)
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: "Invalid input data", details: error },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: "Failed to create customer" },
      { status: 500 }
    )
  }
}