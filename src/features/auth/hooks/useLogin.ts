"use client";

import { isAxiosError } from "axios";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { login } from "../services/auth.service";
import { LoginFormValues } from "../schemas/login.schema";
import { getAuthErrorMessage } from "../utils/get-auth-error-message";
import { getRedirectPathByUser } from "../utils/role-redirect";

const INVALID_CREDENTIALS_MESSAGE = "Documento o contraseña incorrectos.";
const INVALID_CREDENTIALS_GUIDANCE =
  "No pudimos iniciar sesión con esos datos. Verifica tu documento y contraseña o regístrate si aún no tienes una cuenta.";

// Reemplaza el useState(loading)/useState(error) + try/catch a mano
// del LoginPage viejo. TanStack Query da isPending/isError/error
// gratis, y useMutation es la herramienta correcta para una acción
// (no una lectura) como "iniciar sesión".
export function useLogin() {
  const router = useRouter();

  return useMutation({
    mutationFn: (data: LoginFormValues) => login(data),
    onSuccess: (usuario) => {
      // Redirige según el rol del usuario autenticado (ADMINISTRADOR_EPS -> /administrador/dashboard)
      router.push(getRedirectPathByUser(usuario));
    },
  });
}

export function getLoginErrorMessage(error: unknown): string {
  if (
    isAxiosError<{ message?: unknown }>(error) &&
    error.response?.data?.message === INVALID_CREDENTIALS_MESSAGE
  ) {
    return INVALID_CREDENTIALS_GUIDANCE;
  }

  return getAuthErrorMessage(error, "No se pudo iniciar sesión. Intenta de nuevo.");
}
