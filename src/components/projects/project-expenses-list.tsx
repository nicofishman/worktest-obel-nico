import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Receipt } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface Expense {
  id: string;
  description: string;
  amount: number;
  status: string;
  date: Date;
  managerComment: string | null;
  category: {
    name: string;
  };
}

interface Project {
  id: string;
  expenses: Expense[];
}

interface ProjectExpensesListProps {
  project: Project;
  isProjectManager: boolean;
}

export function ProjectExpensesList({
  project,
  isProjectManager,
}: ProjectExpensesListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Gastos del Proyecto
          </span>
          {isProjectManager && (
            <Button asChild>
              <Link href={`/dashboard/expenses/new?projectId=${project.id}`}>
                Nuevo Gasto
              </Link>
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {project.expenses.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No hay gastos registrados para este proyecto</p>
            {isProjectManager && (
              <Button className="mt-4" asChild>
                <Link href={`/dashboard/expenses/new?projectId=${project.id}`}>
                  Crear primer gasto
                </Link>
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {project.expenses.map((expense) => (
              <div key={expense.id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{expense.description}</h4>
                    <p className="text-sm text-muted-foreground">
                      {expense.category.name} •{" "}
                      {format(new Date(expense.date), "dd/MM/yyyy", {
                        locale: es,
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">
                      ${expense.amount.toLocaleString()}
                    </div>
                    <Badge
                      variant={
                        expense.status === "APPROVED"
                          ? "default"
                          : expense.status === "REJECTED"
                          ? "destructive"
                          : expense.status === "SUBMITTED"
                          ? "secondary"
                          : "outline"
                      }
                    >
                      {expense.status}
                    </Badge>
                  </div>
                </div>
                {expense.managerComment && (
                  <div className="mt-2 p-2 bg-muted rounded text-sm">
                    <strong>Comentario del Manager:</strong>{" "}
                    {expense.managerComment}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
