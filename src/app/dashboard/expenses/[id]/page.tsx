import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { redirect, notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Send,
  FileText,
  Download,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { ExpenseDetailActions } from "@/components/expenses/expense-detail-actions";
import { ExpenseAttachments } from "@/components/expenses/expense-attachments";
import { ExpenseAttachmentUpload } from "@/components/expenses/expense-attachment-upload";

interface ExpenseDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ExpenseDetailPage({
  params,
}: ExpenseDetailPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const { id } = await params;
  const isProjectManager = session.user.role === "PROJECT_MANAGER";

  // Obtener el gasto con todas sus relaciones
  const expense = await prisma.expense.findUnique({
    where: { id },
    include: {
      project: true,
      category: true,
      staff: true,
      attachments: true,
    },
  });

  if (!expense) {
    notFound();
  }

  // Verificar permisos según el rol
  if (!isProjectManager && expense.status !== "SUBMITTED") {
    redirect("/dashboard/expenses");
  }

  const statusConfig = {
    DRAFT: { label: "Borrador", variant: "secondary" as const },
    SUBMITTED: { label: "Enviado", variant: "default" as const },
    APPROVED: { label: "Aprobado", variant: "default" as const },
    REJECTED: { label: "Rechazado", variant: "destructive" as const },
  };

  const statusInfo = statusConfig[expense.status];

  // Crear una copia mutable de los attachments para evitar errores de solo lectura
  const attachments = [...expense.attachments];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" asChild>
            <Link href="/dashboard/expenses">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver a Gastos
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Detalle del Gasto
            </h1>
            <p className="text-muted-foreground">{expense.description}</p>
          </div>
        </div>

        <ExpenseDetailActions
          expense={expense}
          isProjectManager={isProjectManager}
        />
      </div>

      {/* Información principal */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Información básica */}
        <Card>
          <CardHeader>
            <CardTitle>Información del Gasto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <div className="flex justify-between">
                <span className="text-sm font-medium">Estado:</span>
                <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
              </div>

              <div className="flex justify-between">
                <span className="text-sm font-medium">Monto:</span>
                <span className="font-semibold">
                  {expense.currency} ${expense.amount.toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm font-medium">Fecha:</span>
                <span>
                  {format(new Date(expense.date), "dd/MM/yyyy", {
                    locale: es,
                  })}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm font-medium">Proyecto:</span>
                <Link
                  href={`/dashboard/projects/${expense.project.id}`}
                  className="text-blue-600 hover:underline"
                >
                  {expense.project.name}
                </Link>
              </div>

              <div className="flex justify-between">
                <span className="text-sm font-medium">Categoría:</span>
                <Badge variant="outline">{expense.category.name}</Badge>
              </div>

              {expense.staff && (
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Staff:</span>
                  <span>{expense.staff.name}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Descripción y comentarios */}
        <Card>
          <CardHeader>
            <CardTitle>Descripción</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed">{expense.description}</p>

            {expense.managerComment && (
              <>
                <Separator className="my-4" />
                <div>
                  <h4 className="font-medium text-sm mb-2">
                    Comentario del Manager
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {expense.managerComment}
                  </p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Adjuntos */}
      {expense.status === "APPROVED" && isProjectManager ? (
        <ExpenseAttachmentUpload
          expenseId={expense.id}
          attachments={attachments}
        />
      ) : attachments.length > 0 ? (
        <ExpenseAttachments attachments={attachments} />
      ) : null}

      {/* Información adicional */}
      <Card>
        <CardHeader>
          <CardTitle>Información Adicional</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h4 className="font-medium text-sm mb-2">Fechas</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>
                  <strong>Creado:</strong>{" "}
                  {format(new Date(expense.createdAt), "dd/MM/yyyy HH:mm", {
                    locale: es,
                  })}
                </p>
                <p>
                  <strong>Actualizado:</strong>{" "}
                  {format(new Date(expense.updatedAt), "dd/MM/yyyy HH:mm", {
                    locale: es,
                  })}
                </p>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-sm mb-2">Adjuntos</h4>
              <div className="text-sm text-muted-foreground">
                <p>
                  <FileText className="inline h-4 w-4 mr-1" />
                  {attachments.length} archivo(s) adjunto(s)
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
