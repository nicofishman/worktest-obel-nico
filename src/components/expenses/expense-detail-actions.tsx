"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Edit, Trash2, Send } from "lucide-react";
import Link from "next/link";
import { DeleteExpenseDialog } from "./delete-expense-dialog";
import { SubmitExpenseDialog } from "./submit-expense-dialog";
import { ApproveExpenseDialog } from "./approve-expense-dialog";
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
  staff: Staff | null;
  attachments: ExpenseAttachment[];
};

interface ExpenseDetailActionsProps {
  expense: ExpenseWithRelations;
  isProjectManager: boolean;
}

export function ExpenseDetailActions({
  expense,
  isProjectManager,
}: ExpenseDetailActionsProps) {
  const [deleteExpenseId, setDeleteExpenseId] = useState<string | null>(null);
  const [submitExpenseId, setSubmitExpenseId] = useState<string | null>(null);
  const [approveExpense, setApproveExpense] =
    useState<ExpenseWithRelations | null>(null);

  return (
    <>
      <div className="flex gap-2">
        {isProjectManager && expense.status === "DRAFT" && (
          <>
            <Button variant="outline" asChild>
              <Link href={`/dashboard/expenses/${expense.id}/edit`}>
                <Edit className="h-4 w-4 mr-2" />
                Editar
              </Link>
            </Button>

            <Button
              variant="default"
              onClick={() => setSubmitExpenseId(expense.id)}
            >
              <Send className="h-4 w-4 mr-2" />
              Enviar para Aprobación
            </Button>

            <Button
              variant="destructive"
              onClick={() => setDeleteExpenseId(expense.id)}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Eliminar
            </Button>
          </>
        )}

        {!isProjectManager && expense.status === "SUBMITTED" && (
          <Button variant="default" onClick={() => setApproveExpense(expense)}>
            Revisar y Aprobar
          </Button>
        )}
      </div>

      {/* Diálogos */}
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
