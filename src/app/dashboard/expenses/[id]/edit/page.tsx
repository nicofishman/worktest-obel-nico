import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { redirect, notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ExpenseForm } from "@/components/expenses/expense-form";
import { ArrowLeft } from "lucide-react";

interface EditExpensePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditExpensePage({
  params,
}: EditExpensePageProps) {
  const session = await auth();

  if (!session?.user || session.user.role !== "PROJECT_MANAGER") {
    redirect("/dashboard");
  }

  const { id } = await params;

  // Obtener el gasto a editar
  const expense = await prisma.expense.findUnique({
    where: { id },
    include: {
      project: true,
      category: true,
      staff: true,
    },
  });

  if (!expense) {
    notFound();
  }

  // Solo se puede editar gastos en estado DRAFT
  if (expense.status !== "DRAFT") {
    redirect(`/dashboard/expenses/${id}`);
  }

  // Obtener datos necesarios para el formulario
  const [projects, categories, staff] = await Promise.all([
    prisma.project.findMany({
      orderBy: { name: "asc" },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
    }),
    prisma.staff.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  // Preparar los datos para el formulario
  const initialData = {
    id: expense.id,
    projectId: expense.projectId,
    categoryId: expense.categoryId,
    staffId: expense.staffId || "",
    amount: expense.amount,
    currency: expense.currency,
    date: expense.date,
    description: expense.description,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Editar Gasto</h1>
          <p className="text-muted-foreground">
            Modifica la información del gasto
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/dashboard/expenses/${expense.id}`}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al Gasto
          </Link>
        </Button>
      </div>

      {/* Formulario */}
      <ExpenseForm
        projects={projects}
        categories={categories}
        staff={staff}
        initialData={initialData}
      />
    </div>
  );
}
