import { z } from "zod";
import { ExpenseStatus } from "@/prisma/enums";

export const expenseSchema = z.object({
  projectId: z.string().min(1, "El proyecto es requerido"),
  categoryId: z.string().min(1, "La categoría es requerida"),
  staffId: z.string().optional(),
  amount: z.number().min(0, "El monto debe ser mayor a 0"),
  currency: z.string().default("USD"),
  date: z.date(),
  description: z.string().min(1, "La descripción es requerida"),
});

export const expenseUpdateSchema = expenseSchema.extend({
  status: z.enum(ExpenseStatus).optional(),
  managerComment: z.string().optional(),
});

export type ExpenseInput = z.infer<typeof expenseSchema>;
export type ExpenseUpdateInput = z.infer<typeof expenseUpdateSchema>;
