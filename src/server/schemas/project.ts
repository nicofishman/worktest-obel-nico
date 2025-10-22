import { z } from "zod";

// Schema para el formulario (acepta strings y dates)
export const projectFormSchema = z.object({
  name: z.string().min(1, "El nombre es requerido"),
  description: z.string().min(1, "La descripción es requerida"),
  startingDate: z.union([z.string(), z.date()]),
  endingDate: z.union([z.string(), z.date()]),
  estimatedBudget: z.number().min(0, "El presupuesto debe ser mayor a 0"),
  countries: z.array(z.string()).min(1, "Debe seleccionar al menos un país"),
  continent: z.string().optional(),
});

// Schema para la API (transforma strings a dates)
export const projectSchema = projectFormSchema.transform((data) => ({
  ...data,
  startingDate:
    typeof data.startingDate === "string"
      ? new Date(data.startingDate)
      : data.startingDate,
  endingDate:
    typeof data.endingDate === "string"
      ? new Date(data.endingDate)
      : data.endingDate,
}));

export type ProjectFormInput = z.infer<typeof projectFormSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
