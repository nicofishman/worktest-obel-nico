import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { expenseSchema } from "@/lib/validations/expense"

export async function POST(request: Request) {
  try {
    const session = await auth()

    if (!session || session.user.role !== "PROJECT_MANAGER") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = expenseSchema.parse(body)

    const expense = await prisma.expense.create({
      data: {
        ...validatedData,
        status: "DRAFT",
      },
    })

    return NextResponse.json(expense)
  } catch (error) {
    console.error("Error creating expense:", error)
    return NextResponse.json({ error: "Error al crear el gasto" }, { status: 500 })
  }
}

export async function GET() {
  try {
    const session = await auth()

    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const expenses = await prisma.expense.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        project: true,
        category: true,
        staff: true,
      },
    })

    return NextResponse.json(expenses)
  } catch (error) {
    console.error("Error fetching expenses:", error)
    return NextResponse.json({ error: "Error al obtener gastos" }, { status: 500 })
  }
}
