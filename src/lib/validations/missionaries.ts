import { z } from "zod";

export const missionarySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nome deve ter pelo menos 2 caracteres")
    .max(120, "Nome deve ter no máximo 120 caracteres"),
  location: z
    .string()
    .trim()
    .min(2, "Local deve ter pelo menos 2 caracteres")
    .max(200, "Local deve ter no máximo 200 caracteres"),
  photo_url: z
    .string()
    .url("URL de foto inválida")
    .optional()
    .nullable()
    .or(z.literal("")),
  profile_id: z.string().uuid("ID de perfil inválido").optional().nullable(),
  email: z
    .string()
    .trim()
    .email("E-mail inválido")
    .optional()
    .nullable()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .min(8, "Telefone muito curto")
    .max(20, "Telefone muito longo")
    .optional()
    .nullable()
    .or(z.literal("")),
  bio: z
    .string()
    .trim()
    .max(500, "Biografia deve ter no máximo 500 caracteres")
    .optional()
    .nullable()
    .or(z.literal("")),
});

export type MissionaryInput = z.infer<typeof missionarySchema>;

export const missionaryUpdateSchema = missionarySchema.extend({
  id: z.string().uuid("ID inválido"),
});

export type MissionaryUpdateInput = z.infer<typeof missionaryUpdateSchema>;
