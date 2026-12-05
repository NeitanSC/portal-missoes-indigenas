import { z } from "zod";

export const inviteUserSchema = z.object({
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  role: z.enum(["missionario", "admin", "visitante"], {
    message: "Permissão inválida",
  }),
});

export type InviteUserInput = z.infer<typeof inviteUserSchema>;

export const emailSchema = z.string().trim().toLowerCase().email("Digite um e-mail válido");

export const otpSchema = z
  .string()
  .trim()
  .regex(/^\d{6,10}$/, "O código tem só números (6 dígitos)");
