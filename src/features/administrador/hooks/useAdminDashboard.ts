import { useQuery } from "@tanstack/react-query";

import { obtenerDashboardEps } from "../services/administrador.service";

import { administradorKeys } from "./administrador.keys";

import type { FiltroReporteEps } from "../types";

// =========================================================
// CONSULTAR DASHBOARD ADMINISTRATIVO
// =========================================================

export function useAdminDashboard(
  filtros?: FiltroReporteEps
) {

  const tieneFiltros = Boolean(
    filtros?.sedeId !== undefined ||
    filtros?.fechaInicio ||
    filtros?.fechaFin
  );

  return useQuery({

    queryKey:
      tieneFiltros && filtros
        ? administradorKeys.dashboardFiltrado(filtros)
        : administradorKeys.dashboard(),

    queryFn: () => obtenerDashboardEps(filtros),

    staleTime: 30_000,

  });
}