import { z } from "zod";

export const staffSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  dni: z.string().min(1, "El DNI es requerido"),
  email: z.email("Email inválido"),
  cbu: z.string().min(1, "El CBU es requerido"),
});

export type StaffInput = z.infer<typeof staffSchema>;
