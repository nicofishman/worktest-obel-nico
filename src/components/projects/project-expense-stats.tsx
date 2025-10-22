import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Expense, Project } from "@/prisma/client";
import { Receipt } from "lucide-react";

interface ProjectExpenseStatsProps {
  project: Project & { expenses: Expense[] };
}

export function ProjectExpenseStats({ project }: ProjectExpenseStatsProps) {
  const totalExpenses = project.expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );
  const approvedExpenses = project.expenses
    .filter((expense) => expense.status === "APPROVED")
    .reduce((sum, expense) => sum + expense.amount, 0);
  const pendingExpenses = project.expenses
    .filter((expense) => expense.status === "SUBMITTED")
    .reduce((sum, expense) => sum + expense.amount, 0);

  const expensesByStatus = {
    DRAFT: project.expenses.filter((e) => e.status === "DRAFT").length,
    SUBMITTED: project.expenses.filter((e) => e.status === "SUBMITTED").length,
    APPROVED: project.expenses.filter((e) => e.status === "APPROVED").length,
    REJECTED: project.expenses.filter((e) => e.status === "REJECTED").length,
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Receipt className="h-5 w-5" />
          Estadísticas de Gastos
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {expensesByStatus.DRAFT}
            </div>
            <div className="text-sm text-muted-foreground">Borrador</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {expensesByStatus.SUBMITTED}
            </div>
            <div className="text-sm text-muted-foreground">Enviados</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {expensesByStatus.APPROVED}
            </div>
            <div className="text-sm text-muted-foreground">Aprobados</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {expensesByStatus.REJECTED}
            </div>
            <div className="text-sm text-muted-foreground">Rechazados</div>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="text-center">
            <div className="text-lg font-semibold text-green-600">
              ${approvedExpenses.toLocaleString()}
            </div>
            <div className="text-sm text-muted-foreground">
              Gastos Aprobados
            </div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-yellow-600">
              ${pendingExpenses.toLocaleString()}
            </div>
            <div className="text-sm text-muted-foreground">Pendientes</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold">
              ${totalExpenses.toLocaleString()}
            </div>
            <div className="text-sm text-muted-foreground">Total Gastado</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
