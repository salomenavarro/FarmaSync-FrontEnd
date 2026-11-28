import type { FiltroReporteEps } from "../types";

// =========================================================
// CLAVES DE CONSULTA DEL ADMINISTRADOR
// =========================================================

export const administradorKeys = {

  all: ["administrador"] as const,

  dashboard: () =>
    [...administradorKeys.all, "dashboard-eps"] as const,

  dashboardFiltrado: (filtros: FiltroReporteEps) =>
    [
      ...administradorKeys.dashboard(),
      {
        sedeId: filtros.sedeId ?? null,
        fechaInicio: filtros.fechaInicio || null,
        fechaFin: filtros.fechaFin || null,
      },
    ] as const,

  empleados: () =>
    [...administradorKeys.all, "empleados"] as const,

};