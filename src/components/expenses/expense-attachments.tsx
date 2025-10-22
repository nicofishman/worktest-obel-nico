"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Eye, Trash2, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import type { ExpenseAttachment } from "@/prisma/client";

interface ExpenseAttachmentsProps {
  attachments: ExpenseAttachment[];
  canDelete?: boolean;
  onAttachmentDeleted?: (attachmentId: string) => void;
}

export function ExpenseAttachments({
  attachments,
  canDelete = false,
  onAttachmentDeleted,
}: ExpenseAttachmentsProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (attachmentId: string) => {
    setDeletingId(attachmentId);
    try {
      const response = await fetch(
        `/api/expenses/attachments?id=${attachmentId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Error al eliminar el archivo");
      }

      // Notificar al componente padre si existe el callback
      onAttachmentDeleted?.(attachmentId);
    } catch (error) {
      console.error("Error deleting attachment:", error);
    } finally {
      setDeletingId(null);
    }
  };
  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith("image/")) return "🖼️";
    if (mimeType.startsWith("application/pdf")) return "📄";
    if (mimeType.startsWith("application/")) return "📋";
    if (mimeType.startsWith("text/")) return "📝";
    return "📎";
  };

  return (
    <div className="space-y-3">
      {attachments.map((attachment) => (
        <div
          key={attachment.id}
          className="flex items-center justify-between p-3 border rounded-lg"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{getFileIcon(attachment.mimeType)}</span>
            <div>
              <p className="font-medium">{attachment.filename}</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{formatFileSize(attachment.size)}</span>
                <Badge variant="outline" className="text-xs">
                  {attachment.mimeType}
                </Badge>
                <span>
                  {format(new Date(attachment.createdAt), "dd/MM/yyyy", {
                    locale: es,
                  })}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <a
                href={attachment.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Eye className="h-4 w-4 mr-1" />
                Ver
              </a>
            </Button>

            <Button variant="outline" size="sm" asChild>
              <a href={attachment.url} download={attachment.filename}>
                <Download className="h-4 w-4 mr-1" />
                Descargar
              </a>
            </Button>

            {canDelete && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleDelete(attachment.id)}
                disabled={deletingId === attachment.id}
              >
                {deletingId === attachment.id ? (
                  <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4 mr-1" />
                )}
                Eliminar
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
