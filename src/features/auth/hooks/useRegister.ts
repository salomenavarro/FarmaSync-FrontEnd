"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { registrar } from "../services/auth.service";
import { RegisterFormValues } from "../schemas/register.schema";
import { getAuthErrorMessage } from "../utils/get-auth-error-message";

export function useRegister() {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: RegisterFormValues) =>
      registrar({
        nombreCompleto: data.nombreCompleto,
        numeroDocumento: data.numeroDocumento,
        telefono: data.telefono,
        correo: data.correo,
        password: data.password,
        recaptchaToken: data.recaptchaToken,
      }),

    // Después de crear la cuenta, se redirige al login.
    onSuccess: () => {
      router.push("/login");
    },
  });
}

export function getRegisterErrorMessage(
  error: unknown,
): string {
  return getAuthErrorMessage(
    error,
    "No se pudo completar el registro. Intenta de nuevo.",
  );
}