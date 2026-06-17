import { z } from "zod";

export const postSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Título deve ter pelo menos 3 caracteres")
    .max(200, "Título deve ter no máximo 200 caracteres"),
  content: z
    .string()
    .trim()
    .min(10, "Conteúdo deve ter pelo menos 10 caracteres")
    .max(10000, "Conteúdo deve ter no máximo 10000 caracteres"),
  image_url: z
    .string()
    .url("URL de imagem inválida")
    .optional()
    .nullable()
    .or(z.literal("")),
  missionary_id: z.string().uuid("ID de missionário inválido").optional().nullable(),
});

export type PostInput = z.infer<typeof postSchema>;

export const postUpdateSchema = postSchema.extend({
  id: z.string().uuid("ID de post inválido"),
});

export type PostUpdateInput = z.infer<typeof postUpdateSchema>;
