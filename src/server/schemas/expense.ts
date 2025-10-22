import { z } from "zod";
import { ExpenseStatus } from "@/prisma/enums";

// Schema para el formulario (acepta strings y dates, currency opcional)
export const expenseFormSchema = z.object({
  projectId: z.string().min(1, "El proyecto es requerido"),
  categoryId: z.string().min(1, "La categoría es requerida"),
  amount: z.number().min(0, "El monto debe ser mayor a 0"),
  currency: z.string().optional(),
  staffId: z.string().optional(),
  date: z.union([z.string(), z.date()]),
  description: z.string().min(1, "La descripción es requerida"),
});

// Schema para la API (transforma strings a dates y establece defaults)
export const expenseSchema = expenseFormSchema.transform((data) => ({
  ...data,
  currency: data.currency || "USD",
  date: typeof data.date === "string" ? new Date(data.date) : data.date,
}));

export const expenseUpdateSchema = expenseFormSchema.extend({
  status: z.enum(ExpenseStatus).optional(),
  managerComment: z.string().optional(),
});

export type ExpenseFormInput = z.infer<typeof expenseFormSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
export type ExpenseUpdateInput = z.infer<typeof expenseUpdateSchema>;
