import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { redirect } from "next/navigation";
import { ExpenseForm } from "@/components/expenses/expense-form";

interface NewExpensePageProps {
  searchParams: Promise<{
    projectId?: string;
  }>;
}

export default async function NewExpensePage({
  searchParams,
}: NewExpensePageProps) {
  const session = await auth();

  if (!session?.user || session.user.role !== "PROJECT_MANAGER") {
    redirect("/dashboard");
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

  const { projectId } = await searchParams;

  // Si hay un projectId en los parámetros, establecerlo como valor inicial
  const initialData = projectId
    ? {
        projectId: projectId,
        categoryId: "",
        amount: 0,
        date: new Date(),
        description: "",
        currency: "USD",
      }
    : undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nuevo Gasto</h1>
        <p className="text-muted-foreground">
          Registra un nuevo gasto para el proyecto
        </p>
      </div>

      <ExpenseForm
        projects={projects}
        categories={categories}
        staff={staff}
        initialData={initialData}
      />
    </div>
  );
}
