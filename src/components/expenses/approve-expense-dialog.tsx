"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ExpenseWithRelations } from "./expenses-table";

interface ApproveExpenseDialogProps {
  expense: ExpenseWithRelations | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApproveExpenseDialog({
  expense,
  open,
  onOpenChange,
}: ApproveExpenseDialogProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [comment, setComment] = useState("");

  const handleAction = async (action: "approve" | "reject") => {
    if (!expense) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/expenses/${expense.id}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ comment }),
      });

      if (!response.ok) {
        throw new Error(
          `Error al ${action === "approve" ? "aprobar" : "rechazar"} el gasto`
        );
      }

      router.refresh();
      onOpenChange(false);
      setComment("");
    } catch (err) {
      setError("Ocurrió un error. Intenta nuevamente.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!expense) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Revisar Gasto</DialogTitle>
          <DialogDescription>Aprueba o rechaza este gasto</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-muted-foreground">Proyecto</Label>
              <p className="font-medium">{expense.project.name}</p>
            </div>
            <div>
              <Label className="text-muted-foreground">Categoría</Label>
              <Badge variant="outline">{expense.category.name}</Badge>
            </div>
            <div>
              <Label className="text-muted-foreground">Monto</Label>
              <p className="font-medium text-lg">
                {expense.currency} ${expense.amount.toLocaleString()}
              </p>
            </div>
            <div>
              <Label className="text-muted-foreground">Fecha</Label>
              <p>
                {format(new Date(expense.date), "dd MMM yyyy", { locale: es })}
              </p>
            </div>
          </div>

          <div>
            <Label className="text-muted-foreground">Descripción</Label>
            <p className="mt-1">{expense.description}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="comment">Comentario (Opcional)</Label>
            <Textarea
              id="comment"
              placeholder="Agrega un comentario sobre tu decisión..."
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              disabled={isLoading}
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2">
            <Button
              onClick={() => handleAction("approve")}
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle className="mr-2 h-4 w-4" />
              )}
              Aprobar
            </Button>
            <Button
              onClick={() => handleAction("reject")}
              disabled={isLoading}
              variant="destructive"
              className="flex-1"
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <XCircle className="mr-2 h-4 w-4" />
              )}
              Rechazar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
