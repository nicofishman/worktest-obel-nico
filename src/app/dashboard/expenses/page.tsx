import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Receipt, Plus } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ExpensesTable } from "@/components/expenses/expenses-table";

export default async function ExpensesPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const isProjectManager = session.user.role === "PROJECT_MANAGER";

  // Obtener gastos según el rol del usuario
  const expenses = await prisma.expense.findMany({
    where: isProjectManager
      ? {} // Project Manager ve todos los gastos
      : { status: "SUBMITTED" }, // Manager solo ve gastos enviados
    include: {
      project: true,
      category: true,
      attachments: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const expensesByStatus = {
    DRAFT: expenses.filter((e) => e.status === "DRAFT").length,
    SUBMITTED: expenses.filter((e) => e.status === "SUBMITTED").length,
    APPROVED: expenses.filter((e) => e.status === "APPROVED").length,
    REJECTED: expenses.filter((e) => e.status === "REJECTED").length,
  };

  const totalAmount = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {isProjectManager ? "Gastos" : "Gastos Pendientes"}
          </h1>
          <p className="text-muted-foreground">
            {isProjectManager
              ? "Gestiona todos los gastos del sistema"
              : "Revisa y aprueba gastos enviados"}
          </p>
        </div>
        {isProjectManager && (
          <Button asChild>
            <Link href="/dashboard/expenses/new">
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Gasto
            </Link>
          </Button>
        )}
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{expenses.length}</div>
            <p className="text-xs text-muted-foreground">
              ${totalAmount.toLocaleString()}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Borrador</CardTitle>
            <div className="h-4 w-4 rounded-full bg-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {expensesByStatus.DRAFT}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Enviados</CardTitle>
            <div className="h-4 w-4 rounded-full bg-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {expensesByStatus.SUBMITTED}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aprobados</CardTitle>
            <div className="h-4 w-4 rounded-full bg-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {expensesByStatus.APPROVED}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rechazados</CardTitle>
            <div className="h-4 w-4 rounded-full bg-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {expensesByStatus.REJECTED}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de gastos */}
      {/* <Card>
        <CardHeader>
          <CardTitle>Lista de Gastos</CardTitle>
        </CardHeader>
        <CardContent>
          {expenses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Receipt className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>
                {isProjectManager
                  ? "No hay gastos registrados"
                  : "No hay gastos pendientes de aprobación"}
              </p>
              {isProjectManager && (
                <Button className="mt-4" asChild>
                  <Link href="/dashboard/expenses/new">Crear primer gasto</Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {expenses.map((expense) => (
                <div key={expense.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold">{expense.description}</h4>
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
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>
                          <strong>Proyecto:</strong> {expense.project.name}
                        </p>
                        <p>
                          <strong>Categoría:</strong> {expense.category.name}
                        </p>
                        <p>
                          <strong>Fecha:</strong>{" "}
                          {format(new Date(expense.date), "dd/MM/yyyy", {
                            locale: es,
                          })}
                        </p>
                        {expense.managerComment && (
                          <p>
                            <strong>Comentario:</strong>{" "}
                            {expense.managerComment}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">
                        ${expense.amount.toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {expense.currency}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card> */}
      <ExpensesTable expenses={expenses} isProjectManager={isProjectManager} />
    </div>
  );
}
