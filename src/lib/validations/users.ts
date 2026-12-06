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

export const accessRequestSchema = z.object({
  name: z.string().trim().min(2, "Digite o seu nome").max(120, "Nome muito longo"),
  email: emailSchema,
  organization: z.string().trim().max(120, "Nome da organização muito longo").optional().or(z.literal("")),
  message: z.string().trim().max(1000, "Mensagem muito longa (máx. 1000 caracteres)").optional().or(z.literal("")),
});

export type AccessRequestInput = z.infer<typeof accessRequestSchema>;
