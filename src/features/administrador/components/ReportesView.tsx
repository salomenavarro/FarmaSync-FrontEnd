"use client";

import { useState } from "react";

import {
  AlertCircle,
  RefreshCw,
  Loader2,
  Filter,
  Info,
} from "lucide-react";

import AdminStats from "./AdminStats";
import DemandaChart from "./DemandaChart";
import EfectividadChart from "./EfectividadChart";
import ReportesFilters from "./ReportesFilters";
import ReportesExport from "./ReportesExport";
import DesabastecimientoTable from "./DesabastecimientoTable";

import { useAdminDashboard } from "../hooks/useAdminDashboard";

import { getAdminErrorMessage } from "../utils/get-admin-error-message";

import type { FiltroReporteEps } from "../types";

// =========================================================
// VISTA PRINCIPAL DE REPORTES E INDICADORES
// =========================================================

export default function ReportesView() {

  // =======================================================
  // ESTADO DE LOS FILTROS
  // =======================================================

  const [filtros, setFiltros] =
    useState<FiltroReporteEps>({});

  // =======================================================
  // CONSULTA DE REPORTES
  // =======================================================

  const reportesQuery = useAdminDashboard(filtros);

  const datos = reportesQuery.data;

  const sedes = datos?.sedes ?? [];

  const cargando = reportesQuery.isFetching;

  const tieneFiltros = Boolean(
    filtros.sedeId !== undefined ||
    filtros.fechaInicio ||
    filtros.fechaFin
  );

  // =======================================================
  // SEDE SELECCIONADA
  // =======================================================

  const sedeSeleccionada = sedes.find(
    (sede) => sede.id === filtros.sedeId
  );

  const nombreSede =
    filtros.sedeId === undefined
      ? "Todas las sedes"
      : sedeSeleccionada?.nombre ??
        `Sede #${filtros.sedeId}`;

  // =======================================================
  // FORMATEAR FECHAS
  // =======================================================

  function formatearFecha(fecha: string) {

    return new Intl.DateTimeFormat("es-CO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(
      new Date(`${fecha}T00:00:00Z`)
    );

  }

  // =======================================================
  // DESCRIPCIÓN DEL PERIODO
  // =======================================================

  const periodoSeleccionado =
    filtros.fechaInicio && filtros.fechaFin
      ? `${formatearFecha(filtros.fechaInicio)} - ${formatearFecha(filtros.fechaFin)}`
      : filtros.fechaInicio
        ? `Desde ${formatearFecha(filtros.fechaInicio)}`
        : filtros.fechaFin
          ? `Hasta ${formatearFecha(filtros.fechaFin)}`
          : "Todo el historial";

  // =======================================================
  // SEDES PARA LA GRÁFICA DE DEMANDA
  // =======================================================

  const sedesDemanda =
    filtros.sedeId !== undefined
      ? sedes.filter(
          (sede) => sede.id === filtros.sedeId
        )
      : sedes;

  return (
    <div className="min-w-0 space-y-4">

      {/* FILTROS DEL REPORTE */}

      <ReportesFilters
        sedes={sedes}
        filtros={filtros}
        onAplicar={setFiltros}
        cargando={cargando}
      />

      {/* RESUMEN DE FILTROS APLICADOS */}

      <section
        aria-label="Filtros aplicados"
        className="
          flex flex-col gap-3
          rounded-2xl border border-[#E3EBF5]
          bg-white p-4
          sm:flex-row sm:items-center
          sm:justify-between
        "
      >

        <div className="flex min-w-0 items-start gap-3">

          <div
            className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-xl bg-[#E8F1FF]
              text-[#0755D8]
            "
          >
            <Filter
              size={19}
              aria-hidden="true"
            />
          </div>

          <div className="min-w-0">

            <h2 className="text-sm font-bold text-[#14285B]">
              {tieneFiltros
                ? "Filtros aplicados"
                : "Reporte general"}
            </h2>

            <p
              className="
                mt-1 text-xs leading-relaxed
                text-[#64748B]
              "
            >
              {nombreSede} · {periodoSeleccionado}
            </p>

          </div>

        </div>

        <button
          type="button"
          disabled={cargando}
          onClick={() => {
            void reportesQuery.refetch();
          }}
          className="
            inline-flex min-h-10 shrink-0
            items-center justify-center gap-2
            rounded-xl border border-[#DCE5F1]
            bg-white px-4 py-2
            text-sm font-semibold text-[#0755D8]
            transition hover:bg-[#E8F1FF]
            disabled:cursor-not-allowed
            disabled:opacity-60
          "
        >

          <RefreshCw
            size={16}
            className={
              cargando ? "animate-spin" : ""
            }
            aria-hidden="true"
          />

          {cargando
            ? "Actualizando..."
            : "Actualizar datos"}

        </button>

      </section>

      {/* ESTADO DE ERROR */}

      {reportesQuery.isError && (

        <section
          role="alert"
          className="
            rounded-[20px] border border-red-200
            bg-white p-6
          "
        >

          <div className="flex flex-col items-center text-center">

            <div
              className="
                mb-4 flex h-14 w-14
                items-center justify-center
                rounded-2xl bg-red-50
                text-red-600
              "
            >
              <AlertCircle
                size={28}
                aria-hidden="true"
              />
            </div>

            <h2 className="font-bold text-[#14285B]">
              No pudimos cargar los reportes
            </h2>

            <p className="mt-2 text-sm text-[#64748B]">
              {getAdminErrorMessage(
                reportesQuery.error,
                "Ocurrió un error al consultar los indicadores."
              )}
            </p>

            <button
              type="button"
              disabled={cargando}
              onClick={() => {
                void reportesQuery.refetch();
              }}
              className="
                mt-4 inline-flex min-h-11
                items-center justify-center gap-2
                rounded-xl bg-[#0755D8]
                px-5 py-2.5
                text-sm font-semibold text-white
                transition hover:bg-[#0648B8]
                disabled:opacity-60
              "
            >
              <RefreshCw
                size={17}
                className={
                  cargando ? "animate-spin" : ""
                }
                aria-hidden="true"
              />

              Reintentar

            </button>

          </div>

        </section>

      )}

      {/* ESTADO DE CARGA */}

      {!reportesQuery.isError &&
        reportesQuery.isPending && (

          <section
            role="status"
            aria-label="Cargando reportes"
            className="space-y-4"
          >

            <div
              className="
                flex items-center justify-center
                gap-2 rounded-xl
                bg-[#E8F1FF] p-3
                text-sm font-medium text-[#0755D8]
              "
            >
              <Loader2
                size={18}
                className="animate-spin"
                aria-hidden="true"
              />

              Consultando indicadores...

            </div>

            <div
              aria-hidden="true"
              className="
                grid grid-cols-1 gap-4
                sm:grid-cols-2 xl:grid-cols-4
              "
            >

              {Array.from({ length: 4 }).map(
                (_, indice) => (

                  <div
                    key={indice}
                    className="
                      h-32 animate-pulse
                      rounded-[20px]
                      border border-[#E3EBF5]
                      bg-white
                    "
                  />

                )
              )}

            </div>

            <div
              aria-hidden="true"
              className="
                grid grid-cols-1 gap-4
                xl:grid-cols-2
              "
            >

              <div
                className="
                  h-80 animate-pulse
                  rounded-[20px]
                  border border-[#E3EBF5]
                  bg-white
                "
              />

              <div
                className="
                  h-80 animate-pulse
                  rounded-[20px]
                  border border-[#E3EBF5]
                  bg-white
                "
              />

            </div>

          </section>

        )}

      {/* CONTENIDO DEL REPORTE */}

      {!reportesQuery.isError && datos && (

        <>

          {/* INDICADORES GENERALES */}

          <AdminStats
            indicadores={datos.indicadores}
          />

          {/* GRÁFICAS */}

          <div
            className="
              grid min-w-0 grid-cols-1
              gap-4
              2xl:grid-cols-[1.15fr_1fr]
            "
          >

            <div className="min-w-0 space-y-2">

              <DemandaChart
                key={JSON.stringify(filtros)}
                demanda={datos.demanda}
                sedes={sedesDemanda}
              />

              <div
                className="
                  flex items-start gap-2
                  rounded-xl border border-[#E3EBF5]
                  bg-white p-3
                "
              >

                <Info
                  size={16}
                  className="
                    mt-0.5 shrink-0
                    text-[#64748B]
                  "
                  aria-hidden="true"
                />

                <p
                  className="
                    text-xs leading-relaxed
                    text-[#64748B]
                  "
                >
                  La gráfica permite consultar los últimos
                  días con solicitudes registradas dentro
                  de los filtros aplicados al reporte.
                </p>

              </div>

            </div>

            <div className="min-w-0">

              <EfectividadChart
                efectividad={datos.efectividad}
              />

            </div>

          </div>

          {/* DESABASTECIMIENTO */}

          <DesabastecimientoTable
            desabastecimiento={
              datos.desabastecimientoPorSede
            }
          />

        </>

      )}

      {/* EXPORTACIÓN DE REPORTES */}

      <ReportesExport
        filtros={filtros}
        deshabilitado={
          cargando ||
          reportesQuery.isError ||
          !datos
        }
      />

    </div>
  );
}