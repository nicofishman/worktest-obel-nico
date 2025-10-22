"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Pencil, Trash2, Send, FileText, ArrowUpDown } from "lucide-react";
import { DeleteExpenseDialog } from "./delete-expense-dialog";
import { SubmitExpenseDialog } from "./submit-expense-dialog";
import { ApproveExpenseDialog } from "./approve-expense-dialog";
import type { ExpenseStatus } from "@/prisma/enums";

import type {
  Expense,
  Project,
  Category,
  Staff,
  ExpenseAttachment,
} from "@/prisma/client";

export type ExpenseWithRelations = Expense & {
  project: Project;
  category: Category;
  attachments: ExpenseAttachment[];
};

interface ExpensesTableProps {
  expenses: ExpenseWithRelations[];
  isProjectManager: boolean;
}

const statusConfig = {
  DRAFT: { label: "Borrador", variant: "secondary" as const, order: 1 },
  SUBMITTED: { label: "Enviado", variant: "default" as const, order: 2 },
  APPROVED: { label: "Aprobado", variant: "default" as const, order: 3 },
  REJECTED: { label: "Rechazado", variant: "destructive" as const, order: 4 },
};

type SortOrder = "asc" | "desc" | "none";

export function ExpensesTable({
  expenses,
  isProjectManager,
}: ExpensesTableProps) {
  const [deleteExpenseId, setDeleteExpenseId] = useState<string | null>(null);
  const [submitExpenseId, setSubmitExpenseId] = useState<string | null>(null);
  const [approveExpense, setApproveExpense] =
    useState<ExpenseWithRelations | null>(null);
  const [statusSortOrder, setStatusSortOrder] = useState<SortOrder>("none");

  // Función para cambiar el ordenamiento
  const handleStatusSort = () => {
    if (statusSortOrder === "none") {
      setStatusSortOrder("asc");
    } else if (statusSortOrder === "asc") {
      setStatusSortOrder("desc");
    } else {
      setStatusSortOrder("none");
    }
  };

  // Ordenar gastos según el estado seleccionado
  const sortedExpenses = useMemo(() => {
    if (statusSortOrder === "none") {
      return expenses;
    }

    return [...expenses].sort((a, b) => {
      const aOrder = statusConfig[a.status].order;
      const bOrder = statusConfig[b.status].order;

      if (statusSortOrder === "asc") {
        return aOrder - bOrder;
      } else {
        return bOrder - aOrder;
      }
    });
  }, [expenses, statusSortOrder]);

  if (expenses.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
        <p className="text-muted-foreground">No hay gastos en esta categoría</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-lg border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Proyecto</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Monto</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleStatusSort}
                  className="h-auto p-0 font-medium hover:bg-transparent"
                >
                  Estado
                  <ArrowUpDown
                    className={`ml-2 h-4 w-4 ${
                      statusSortOrder === "none"
                        ? "text-muted-foreground"
                        : "text-primary"
                    }`}
                  />
                </Button>
              </TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedExpenses.map((expense) => {
              const statusInfo = statusConfig[expense.status];
              return (
                <TableRow key={expense.id}>
                  <TableCell>
                    <p className="font-medium">{expense.project.name}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{expense.category.name}</Badge>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="text-sm line-clamp-1">
                        {expense.description}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">
                      {expense.currency} ${expense.amount.toLocaleString()}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm">
                      {format(new Date(expense.date), "dd MMM yyyy", {
                        locale: es,
                      })}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusInfo.variant}>
                      {statusInfo.label}
                    </Badge>
                    {expense.attachments.length > 0 && (
                      <Badge variant="outline" className="ml-2">
                        <FileText className="h-3 w-3 mr-1" />
                        {expense.attachments.length}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" asChild>
                        <Link href={`/dashboard/expenses/${expense.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>

                      {isProjectManager && expense.status === "DRAFT" && (
                        <>
                          <Button variant="ghost" size="icon" asChild>
                            <Link
                              href={`/dashboard/expenses/${expense.id}/edit`}
                            >
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setSubmitExpenseId(expense.id)}
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteExpenseId(expense.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}

                      {!isProjectManager && expense.status === "SUBMITTED" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setApproveExpense(expense)}
                        >
                          Revisar
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <DeleteExpenseDialog
        expenseId={deleteExpenseId}
        open={!!deleteExpenseId}
        onOpenChange={(open) => !open && setDeleteExpenseId(null)}
      />

      <SubmitExpenseDialog
        expenseId={submitExpenseId}
        open={!!submitExpenseId}
        onOpenChange={(open) => !open && setSubmitExpenseId(null)}
      />

      <ApproveExpenseDialog
        expense={approveExpense}
        open={!!approveExpense}
        onOpenChange={(open) => !open && setApproveExpense(null)}
      />
    </>
  );
}
