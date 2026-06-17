import { z } from "zod";

export const inviteUserSchema = z.object({
  email: z.string().trim().email("E-mail inválido"),
  role: z.enum(["missionario", "admin"], {
    message: "Role deve ser missionario ou admin",
  }),
});

export type InviteUserInput = z.infer<typeof inviteUserSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("E-mail inválido"),
  password: z
    .string()
    .min(8, "Senha deve ter pelo menos 8 caracteres")
    .max(128, "Senha muito longa"),
});

export type LoginInput = z.infer<typeof loginSchema>;
