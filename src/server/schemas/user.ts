import { z } from "zod";
import { UserRole } from "../../../generated/prisma/enums";

// Schema base de usuario con todos los campos
export const userSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1, "El nombre es requerido").max(100).nullable(),
  email: z.email("Email inválido"),
  password: z
    .string()
    .min(6, "La contraseña debe tener al menos 6 caracteres")
    .optional(),
  role: z.enum(UserRole),
  emailVerified: z.date().nullable(),
  image: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Schemas que extienden del base usando pick/omit
export const createUserSchema = userSchema
  .pick({
    name: true,
    email: true,
    password: true,
    role: true,
  })
  .extend({
    password: z
      .string()
      .min(6, "La contraseña debe tener al menos 6 caracteres"), // Hacer password requerido
  });

export const updateUserSchema = userSchema
  .pick({
    name: true,
    email: true,
    role: true,
  })
  .partial();

export const loginSchema = userSchema
  .pick({
    email: true,
    password: true,
  })
  .extend({
    password: z.string().min(1, "La contraseña es requerida"), // Hacer password requerido
  });

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "La contraseña actual es requerida"),
  newPassword: z
    .string()
    .min(6, "La nueva contraseña debe tener al menos 6 caracteres"),
});

export const userResponseSchema = userSchema.omit({
  password: true,
});

// Tipos TypeScript derivados de los schemas
export type User = z.infer<typeof userSchema>;
export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type UserResponse = z.infer<typeof userResponseSchema>;
