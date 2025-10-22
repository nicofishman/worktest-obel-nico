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

    if (!session || session.user.role !== "MANAGER") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const { comment } = body;

    const expense = await prisma.expense.update({
      where: { id },
      data: {
        status: "REJECTED",
        managerComment: comment || null,
      },
    });

    return NextResponse.json(expense);
  } catch (error) {
    console.error("Error rejecting expense:", error);
    return NextResponse.json(
      { error: "Error al rechazar el gasto" },
      { status: 500 }
    );
  }
}
