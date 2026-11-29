"use client";

import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import AlertasStats from "./AlertasStats";
import AlertasTable from "./AlertasTable";

import { useAdminDashboard } from "../hooks/useAdminDashboard";

import { getAdminErrorMessage } from "../utils/get-admin-error-message";

// =========================================================
// VISTA PRINCIPAL DE ALERTAS DE STOCK
// =========================================================

export default function AlertasView() {

  // =======================================================
  // CONSULTA A LA API
  // =======================================================

  const dashboardQuery = useAdminDashboard();

  const alertas = dashboardQuery.data?.alertasStock ?? [];
  const sedes = dashboardQuery.data?.sedes ?? [];

  // =======================================================
  // ESTADO DE CARGA
  // =======================================================

  if (dashboardQuery.isLoading) {
    return (
      <div
        role="status"
        aria-label="Cargando alertas de stock"
        className="space-y-4"
      >

        {/* INDICADORES DE CARGA */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="
                h-32 animate-pulse
                rounded-[20px]
                border border-[#E3EBF5]
                bg-white
              "
            />
          ))}

        </div>

        {/* TABLA DE CARGA */}

        <div
          className="
            h-80 animate-pulse
            rounded-[20px]
            border border-[#E3EBF5]
            bg-white
          "
        />

      </div>
    );
  }

  // =======================================================
  // ERROR AL CONSULTAR LA INFORMACIÓN
  // =======================================================

  if (dashboardQuery.isError) {

    const mensajeError = getAdminErrorMessage(
      dashboardQuery.error,
      "No pudimos cargar las alertas de stock."
    );

    return (
      <section
        role="alert"
        className="
          rounded-[20px]
          border border-[#FECACA]
          bg-[#FFF5F5]
          p-8 text-center
        "
      >

        <AlertCircle
          size={36}
          className="mx-auto text-[#DC2626]"
          aria-hidden="true"
        />

        <h2 className="mt-3 text-base font-bold text-[#14285B]">
          Error al cargar las alertas de stock
        </h2>

        <p className="mt-2 text-sm text-[#64748B]">
          {mensajeError}
        </p>

        <button
          type="button"
          onClick={() => dashboardQuery.refetch()}
          disabled={dashboardQuery.isFetching}
          className="
            mt-5 inline-flex cursor-pointer
            items-center gap-2
            rounded-xl bg-[#0755D8]
            px-4 py-2.5
            text-sm font-semibold text-white
            transition-colors
            hover:bg-[#0647B8]
            disabled:cursor-not-allowed
            disabled:opacity-60
          "
        >

          <RefreshCw
            size={16}
            aria-hidden="true"
            className={
              dashboardQuery.isFetching
                ? "animate-spin"
                : ""
            }
          />

          {dashboardQuery.isFetching
            ? "Cargando..."
            : "Reintentar"}

        </button>

      </section>
    );
  }

  // =======================================================
  // CONTENIDO PRINCIPAL
  // =======================================================

  return (
    <div className="space-y-4">

      {/* INDICADORES DE ALERTAS */}

      <AlertasStats
        alertas={alertas}
      />

      {/* ACTUALIZAR INFORMACIÓN */}

      <div className="flex justify-end">

        <button
          type="button"
          onClick={() => dashboardQuery.refetch()}
          disabled={dashboardQuery.isFetching}
          className="
            inline-flex cursor-pointer
            items-center justify-center gap-2
            rounded-xl border border-[#D6E6FF]
            bg-white px-4 py-2.5
            text-xs font-semibold text-[#0755D8]
            transition-colors
            hover:bg-[#EFF6FF]
            disabled:cursor-not-allowed
            disabled:opacity-60
          "
        >

          <RefreshCw
            size={16}
            aria-hidden="true"
            className={
              dashboardQuery.isFetching
                ? "animate-spin"
                : ""
            }
          />

          {dashboardQuery.isFetching
            ? "Actualizando..."
            : "Actualizar información"}

        </button>

      </div>

      {/* TABLA DE ALERTAS */}

      <AlertasTable
        alertas={alertas}
        sedes={sedes}
      />

    </div>
  );
}