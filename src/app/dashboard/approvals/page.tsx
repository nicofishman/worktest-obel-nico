import { auth } from "@/server/auth/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/server/db/prisma";
import { ExpensesTable } from "@/components/expenses/expenses-table";

export default async function ApprovalsPage() {
  const session = await auth();

  if (session?.user.role !== "MANAGER") {
    redirect("/dashboard");
  }

  const expenses = await prisma.expense.findMany({
    where: {
      status: "SUBMITTED",
    },
    orderBy: { createdAt: "desc" },
    include: {
      project: true,
      category: true,
      attachments: true,
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Aprobaciones</h2>
        <p className="text-muted-foreground">
          Revisa y aprueba los gastos enviados
        </p>
      </div>

      <ExpensesTable expenses={expenses} isProjectManager={false} />
    </div>
  );
}
