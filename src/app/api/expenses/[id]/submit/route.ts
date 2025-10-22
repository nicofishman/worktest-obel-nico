import { NextResponse } from "next/server";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const { id } = await params;

    if (!session || session.user.role !== "PROJECT_MANAGER") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const expense = await prisma.expense.update({
      where: { id },
      data: { status: "SUBMITTED" },
    });

    return NextResponse.json(expense);
  } catch (error) {
    console.error("Error submitting expense:", error);
    return NextResponse.json(
      { error: "Error al enviar el gasto" },
      { status: 500 }
    );
  }
}
