import { z } from "zod";

export const perfilSchema = z.object({
  nombreCompleto: z
    .string()
    .trim()
    .min(3, "El nombre completo es obligatorio (mínimo 3 caracteres)."),

  numeroDocumento: z
    .string()
    .trim()
    .regex(/^\d{6,12}$/, "Ingresa un documento válido (entre 6 y 12 dígitos)."),

  telefono: z
    .string()
    .trim()
    .regex(/^\d{7,15}$/, "Ingresa un teléfono válido (entre 7 y 15 dígitos)."),

  correo: z
    .string()
    .trim()
    .email("Ingresa un correo electrónico válido."),
});

export type PerfilFormValues = z.infer<typeof perfilSchema>;