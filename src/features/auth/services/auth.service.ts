import { apiClient } from "@/lib/http/axios";
import { LoginFormValues } from "../schemas/login.schema";
import { RegisterFormValues } from "../schemas/register.schema";
import { AuthenticatedUser } from "../types/user";

interface LoginResponse {
  usuario: AuthenticatedUser;
}

// Datos de registro que recibe el backend.
// La confirmación de contraseña solo se valida en el frontend.
type RegisterPayload = Omit<RegisterFormValues, "confirmPassword">;

// =========================================================
// INICIO DE SESIÓN
// =========================================================

// La cookie httpOnly la establece el backend.
// El servicio no almacena manualmente la sesión.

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

// El registro no inicia sesión automáticamente.
// Solo confirma que el usuario quedó creado.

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