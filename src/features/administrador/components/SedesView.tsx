"use client";

import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import SedesStats from "./SedesStats";
import SedesTable from "./SedesTable";

import { useAdminDashboard } from "../hooks/useAdminDashboard";
import { useFarmaceuticos } from "../hooks/useEmpleadosAdmin";

import { getAdminErrorMessage } from "../utils/get-admin-error-message";

// =========================================================
// VISTA PRINCIPAL DE SEDES DE FARMACIA
// =========================================================

export default function SedesView() {

  // =======================================================
  // CONSULTAS A LA API
  // =======================================================

  const dashboardQuery = useAdminDashboard();
  const empleadosQuery = useFarmaceuticos();

  const sedes = dashboardQuery.data?.sedes ?? [];
  const farmaceuticos = empleadosQuery.data ?? [];

  // =======================================================
  // ESTADO DE CARGA
  // =======================================================

  if (
    dashboardQuery.isLoading ||
    empleadosQuery.isLoading
  ) {
    return (
      <div
        role="status"
        aria-label="Cargando sedes de farmacia"
        className="space-y-4"
      >

        {/* INDICADORES DE CARGA */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {[0, 1, 2].map((item) => (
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

  if (
    dashboardQuery.isError ||
    empleadosQuery.isError
  ) {

    const mensajeError = getAdminErrorMessage(
      dashboardQuery.error ?? empleadosQuery.error,
      "No pudimos cargar la información de las sedes de farmacia."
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
          Error al cargar las sedes de farmacia
        </h2>

        <p className="mt-2 text-sm text-[#64748B]">
          {mensajeError}
        </p>

        <button
          type="button"
          onClick={() => {
            dashboardQuery.refetch();
            empleadosQuery.refetch();
          }}
          className="
            mt-5 inline-flex cursor-pointer
            items-center gap-2
            rounded-xl bg-[#0755D8]
            px-4 py-2.5
            text-sm font-semibold text-white
            transition-colors
            hover:bg-[#0647B8]
          "
        >
          <RefreshCw size={16} aria-hidden="true" />

          Reintentar

        </button>

      </section>
    );
  }

  // =======================================================
  // CONTENIDO PRINCIPAL
  // =======================================================

  return (
    <div className="space-y-4">

      {/* INDICADORES DE SEDES */}

      <SedesStats
        sedes={sedes}
      />

      {/* TABLA DE SEDES */}

      <SedesTable
        sedes={sedes}
        farmaceuticos={farmaceuticos}
      />

    </div>
  );
}