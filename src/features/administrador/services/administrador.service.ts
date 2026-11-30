import { apiClient } from "@/lib/api";

import type {
  AdminDashboardData,
  Farmaceutico,
  FarmaceuticoFormData,
  FiltroReporteEps,
  FormatoReporte,
} from "../types";

// =========================================================
// RESPUESTA DE EMPLEADOS DEL BACKEND
// =========================================================

interface EmpleadoApiResponse {
  id: number;
  nombreCompleto: string;
  numeroDocumento: string;
  correo: string;
  telefono?: string | null;
  activo?: boolean;
  sedeId?: number;
  sede?: {
    id: number;
    nombre: string;
  } | null;
  createdAt?: string;
}

// =========================================================
// SEPARAR NOMBRES Y APELLIDOS
// =========================================================

function separarNombreCompleto(nombreCompleto: string) {
  const partes = nombreCompleto.trim().split(/\s+/);

  if (partes.length <= 1) {
    return {
      nombres: partes[0] || "Farmacéutico",
      apellidos: "EPS",
    };
  }

  const mitad = Math.ceil(partes.length / 2);

  return {
    nombres: partes.slice(0, mitad).join(" "),
    apellidos: partes.slice(mitad).join(" "),
  };
}

// =========================================================
// MAPEAR FARMACÉUTICO
// =========================================================

function mapearFarmaceutico(
  item: EmpleadoApiResponse
): Farmaceutico {

  const { nombres, apellidos } =
    separarNombreCompleto(item.nombreCompleto);

  return {
    id: item.id,
    nombres,
    apellidos,
    numeroDocumento: item.numeroDocumento,
    correo: item.correo,
    telefono: item.telefono ?? "",
    sedeId: item.sedeId ?? item.sede?.id ?? 0,
    estado:
      item.activo === false
        ? "INACTIVO"
        : "ACTIVO",
    fechaCreacion:
      item.createdAt ?? new Date().toISOString(),
  };
}

// =========================================================
// CONSTRUIR PARÁMETROS DE REPORTES
// =========================================================

function construirParametrosReporte(
  filtros?: FiltroReporteEps
): FiltroReporteEps {

  return {
    ...(filtros?.sedeId !== undefined
      ? { sedeId: filtros.sedeId }
      : {}),

    ...(filtros?.fechaInicio
      ? { fechaInicio: filtros.fechaInicio }
      : {}),

    ...(filtros?.fechaFin
      ? { fechaFin: filtros.fechaFin }
      : {}),
  };
}

// =========================================================
// OBTENER DASHBOARD ADMINISTRATIVO
// =========================================================

export async function obtenerDashboardEps(
  filtros?: FiltroReporteEps
): Promise<AdminDashboardData> {

  const { data } =
    await apiClient.get<AdminDashboardData>(
      "/reports/dashboard-eps",
      {
        params: construirParametrosReporte(filtros),
      }
    );

  return data;
}

// =========================================================
// EXPORTAR REPORTE ADMINISTRATIVO
// =========================================================

export async function exportarReporteEps(
  formato: FormatoReporte,
  filtros?: FiltroReporteEps
): Promise<Blob> {

  const { data } = await apiClient.get<Blob>(
    `/reports/dashboard-eps/export/${formato}`,
    {
      params: construirParametrosReporte(filtros),

      responseType: "blob",

      headers: {
        Accept:
          formato === "excel"
            ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            : "application/pdf",
      },
    }
  );

  return data;
}

// =========================================================
// LISTAR FARMACÉUTICOS
// =========================================================

export async function listarFarmaceuticos(): Promise<
  Farmaceutico[]
> {

  const { data } =
    await apiClient.get<EmpleadoApiResponse[]>(
      "/users/empleados"
    );

  return data.map(mapearFarmaceutico);
}

// =========================================================
// CREAR FARMACÉUTICO
// =========================================================

export async function crearFarmaceutico(
  datos: FarmaceuticoFormData
): Promise<void> {

  await apiClient.post("/users/empleados", {
    nombreCompleto:
      `${datos.nombres} ${datos.apellidos}`.trim(),

    numeroDocumento: datos.numeroDocumento,

    correo: datos.correo,

    telefono: datos.telefono.trim() || undefined,

    password: datos.password,

    sedeId: Number(datos.sedeId),
  });
}

// =========================================================
// ACTUALIZAR FARMACÉUTICO
// =========================================================

export async function actualizarFarmaceutico(
  id: number,
  datos: FarmaceuticoFormData
): Promise<void> {

  await apiClient.patch(`/users/empleados/${id}`, {
    nombreCompleto:
      `${datos.nombres} ${datos.apellidos}`.trim(),

    numeroDocumento: datos.numeroDocumento,

    correo: datos.correo,

    telefono: datos.telefono.trim() || undefined,

    sedeId: Number(datos.sedeId),

    activo: datos.estado === "ACTIVO",
  });
}

// =========================================================
// CAMBIAR ESTADO DEL FARMACÉUTICO
// =========================================================

export async function cambiarEstadoFarmaceutico(
  id: number
): Promise<void> {

  await apiClient.patch(
    `/users/empleados/${id}/estado`
  );
}