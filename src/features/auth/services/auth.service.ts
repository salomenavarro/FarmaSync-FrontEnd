import { apiClient } from "@/lib/http/axios";

import { LoginFormValues } from "../schemas/login.schema";
import { RegisterFormValues } from "../schemas/register.schema";
import { ForgotPasswordFormValues } from "../schemas/forgot-password.schema";
import { ResetPasswordFormValues } from "../schemas/reset-password.schema";

import { AuthenticatedUser } from "../types/user";

interface LoginResponse {
  usuario: AuthenticatedUser;
}

// La confirmación de contraseña solo se valida en el frontend.
type RegisterPayload = Omit<RegisterFormValues, "confirmPassword">;

// =========================================================
// INICIO DE SESIÓN
// =========================================================

export async function login(
  data: LoginFormValues,
): Promise<AuthenticatedUser> {
  const response = await apiClient.post<LoginResponse>(
    "/auth/login",
    data,
  );

  return response.data.usuario;
}

// =========================================================
// REGISTRO
// =========================================================

export async function registrar(
  data: RegisterPayload,
): Promise<AuthenticatedUser> {
  const response = await apiClient.post<AuthenticatedUser>(
    "/auth/register",
    data,
  );

  return response.data;
}

// =========================================================
// CERRAR SESIÓN
// =========================================================

export async function logout(): Promise<void> {
  await apiClient.post("/auth/logout");
}

// =========================================================
// INICIO DE SESIÓN CON GOOGLE
// =========================================================

export async function loginWithGoogle(
  credentialToken: string,
): Promise<AuthenticatedUser> {
  const response = await apiClient.post<LoginResponse>(
    "/auth/google",
    {
      credentialToken,
    },
  );

  return response.data.usuario;
}

// =========================================================
// RECUPERACIÓN DE CONTRASEÑA
// =========================================================

export async function solicitarRecuperacion(
  data: ForgotPasswordFormValues,
): Promise<{ message: string }> {
  const response = await apiClient.post<{ message: string }>(
    "/auth/recover-password",
    {
      numeroDocumento: data.numeroDocumento,
    },
  );

  return response.data;
}

// =========================================================
// RESTABLECIMIENTO DE CONTRASEÑA
// =========================================================

export async function restablecerPassword(
  data: Omit<ResetPasswordFormValues, "confirmPassword">,
): Promise<{ message: string }> {
  const response = await apiClient.post<{ message: string }>(
    "/auth/reset-password",
    {
      token: data.token,
      nuevaPassword: data.password,
    },
  );

  return response.data;
}