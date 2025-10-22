import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/server/auth/auth";
import { prisma } from "@/server/db/prisma";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { existsSync } from "fs";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== "PROJECT_MANAGER") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File;
    const expenseId = formData.get("expenseId") as string;

    if (!file || !expenseId) {
      return NextResponse.json(
        { error: "Archivo y ID de gasto requeridos" },
        { status: 400 }
      );
    }

    // Verificar que el gasto existe y está aprobado
    const expense = await prisma.expense.findUnique({
      where: { id: expenseId },
    });

    if (!expense) {
      return NextResponse.json(
        { error: "Gasto no encontrado" },
        { status: 404 }
      );
    }

    if (expense.status !== "APPROVED") {
      return NextResponse.json(
        { error: "Solo se pueden adjuntar facturas a gastos aprobados" },
        { status: 400 }
      );
    }

    // Validar tipo de archivo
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
      return NextResponse.json(
        { error: "Tipo de archivo no permitido" },
        { status: 400 }
      );
    }

    // Validar tamaño (10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Archivo demasiado grande" },
        { status: 400 }
      );
    }

    // Crear directorio si no existe
    const uploadDir = join(process.cwd(), "public", "uploads", "expenses");
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Generar nombre único para el archivo
    const timestamp = Date.now();
    const fileExtension = file.name.split(".").pop();
    const fileName = `${expenseId}_${timestamp}.${fileExtension}`;
    const filePath = join(uploadDir, fileName);

    // Convertir File a Buffer y guardar
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    console.log("Guardando archivo:", fileName);
    console.log("Tamaño del buffer:", buffer.length);
    console.log("Ruta completa:", filePath);

    await writeFile(filePath, buffer);

    // Verificar que el archivo se guardó correctamente
    const stats = await import("fs").then((fs) => fs.promises.stat(filePath));
    console.log("Archivo guardado, tamaño:", stats.size);

    // Guardar información en la base de datos
    const attachment = await prisma.expenseAttachment.create({
      data: {
        expenseId,
        filename: file.name,
        url: `/uploads/expenses/${fileName}`,
        mimeType: file.type,
        size: file.size,
      },
    });

    return NextResponse.json(attachment);
  } catch (error) {
    console.error("Error uploading attachment:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user || session.user.role !== "PROJECT_MANAGER") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const attachmentId = searchParams.get("id");

    if (!attachmentId) {
      return NextResponse.json(
        { error: "ID de adjunto requerido" },
        { status: 400 }
      );
    }

    // Obtener el adjunto
    const attachment = await prisma.expenseAttachment.findUnique({
      where: { id: attachmentId },
      include: { expense: true },
    });

    if (!attachment) {
      return NextResponse.json(
        { error: "Adjunto no encontrado" },
        { status: 404 }
      );
    }

    // Verificar que el gasto está aprobado
    if (attachment.expense.status !== "APPROVED") {
      return NextResponse.json(
        { error: "Solo se pueden eliminar facturas de gastos aprobados" },
        { status: 400 }
      );
    }

    // Eliminar archivo físico
    const filePath = join(process.cwd(), "public", attachment.url);
    if (existsSync(filePath)) {
      await writeFile(filePath, ""); // Vaciar el archivo
    }

    // Eliminar registro de la base de datos
    await prisma.expenseAttachment.delete({
      where: { id: attachmentId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting attachment:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
