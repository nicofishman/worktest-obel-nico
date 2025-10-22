"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, FileText, X, Loader2 } from "lucide-react";
import { ExpenseAttachments } from "./expense-attachments";
import type { ExpenseAttachment } from "@/prisma/client";

interface ExpenseAttachmentUploadProps {
  expenseId: string;
  attachments: ExpenseAttachment[];
  onAttachmentAdded?: (attachment: ExpenseAttachment) => void;
}

export function ExpenseAttachmentUpload({
  expenseId,
  attachments,
  onAttachmentAdded,
}: ExpenseAttachmentUploadProps) {
  const [localAttachments, setLocalAttachments] =
    useState<ExpenseAttachment[]>(attachments);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];

    // Validaciones
    if (file.size > 10 * 1024 * 1024) {
      // 10MB limit
      setError("El archivo es demasiado grande. Máximo 10MB.");
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError(
        "Tipo de archivo no permitido. Solo se permiten imágenes, PDFs y documentos de texto."
      );
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("expenseId", expenseId);

      const response = await fetch("/api/expenses/attachments", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Error al subir el archivo");
      }

      const newAttachment = await response.json();

      // Actualizar el estado local con el nuevo adjunto
      setLocalAttachments((prev) => [...prev, newAttachment]);

      // Limpiar el input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      // Notificar al componente padre si existe el callback
      onAttachmentAdded?.(newAttachment);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al subir el archivo"
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="h-5 w-5" />
          Facturas Adjuntas
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Zona de subida */}
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            dragOver
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/25 hover:border-muted-foreground/50"
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <FileText className="h-8 w-8 mx-auto mb-3 text-muted-foreground" />
          <div className="space-y-2">
            <p className="font-medium">
              Arrastra tu factura aquí o haz clic para seleccionar
            </p>
            <p className="text-sm text-muted-foreground">
              Formatos permitidos: JPG, PNG, PDF, DOC, DOCX, TXT
            </p>
            <p className="text-xs text-muted-foreground">Tamaño máximo: 10MB</p>
          </div>

          <Button
            className="mt-3"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Subiendo...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Seleccionar Archivo
              </>
            )}
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileInputChange}
            accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx,.txt"
          />
        </div>

        {error && (
          <Alert variant="destructive">
            <X className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Lista de adjuntos existentes */}
        {localAttachments.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-medium text-sm">
              Archivos adjuntos ({localAttachments.length})
            </h4>
            <ExpenseAttachments
              attachments={localAttachments}
              canDelete={true}
              onAttachmentDeleted={(attachmentId) => {
                // Actualizar el estado local removiendo el adjunto eliminado
                setLocalAttachments((prev) =>
                  prev.filter((att) => att.id !== attachmentId)
                );
              }}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
