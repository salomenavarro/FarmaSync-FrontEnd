import { z } from "zod";

// RF-001: datos obligatorios para el registro.
// La confirmación de contraseña se valida únicamente
// en el frontend.

export const registerSchema = z
  .object({
    nombreCompleto: z
      .string()
      .min(1, "El nombre completo es obligatorio."),

    numeroDocumento: z
      .string()
      .min(1, "El número de documento es obligatorio."),

    telefono: z
      .string()
      .min(1, "El teléfono es obligatorio."),

    correo: z
      .string()
      .email("Ingresa un correo válido."),

    password: z
      .string()
      .min(8, "La contraseña debe tener mínimo 8 caracteres.")
      .regex(/[A-Z]/, "Debe tener al menos una mayúscula.")
      .regex(/[0-9]/, "Debe tener al menos un número."),

    confirmPassword: z
      .string()
      .min(1, "Debes confirmar tu contraseña."),

    recaptchaToken: z
      .string()
      .min(1, "Por favor confirma que no eres un robot."),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: "Las contraseñas no coinciden.",
      path: ["confirmPassword"],
    },
  );

export type RegisterFormValues = z.infer<typeof registerSchema>;