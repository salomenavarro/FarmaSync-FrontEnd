"use client";

import { AlertCircle, LoaderCircle, RefreshCw } from "lucide-react";

import type { Notificacion } from "../types";
import { useNotificaciones } from "../hooks/useNotificaciones";

import NotificacionesHeader from "./NotificacionesHeader";
import NotificacionesStats from "./NotificacionesStats";
import NotificacionesTabs from "./NotificacionesTabs";
import NotificacionesFilters from "./NotificacionesFilters";
import NotificacionCard from "./NotificacionCard";
import NotificacionesEmptyState from "./NotificacionesEmptyState";

interface NotificacionesViewProps {
  notificacionesIniciales?: Notificacion[];
  fechaInicial?: number;
}

export default function NotificacionesView({
  notificacionesIniciales = [],
  fechaInicial = Date.now(),
}: NotificacionesViewProps) {
  const {
    notificacionesFiltradas,
    notificacionesAgrupadas,
    indicadores,
    ahora,
    cargando,
    error,
    recargarNotificaciones,
    vista,
    setVista,
    filtros,
    setFiltros,
    hayFiltros,
    limpiarFiltros,
    marcarComoLeida,
    marcarComoNoLeida,
    marcarTodasComoLeidas,
  } = useNotificaciones(notificacionesIniciales, fechaInicial);

  const cantidadResultados = notificacionesFiltradas.length;

  return (
    <div className="mx-auto min-h-full min-w-0 w-full max-w-[1800px] bg-[#F5F9FF] p-3">
      <div className="mx-auto w-full max-w-[1800px] space-y-3">
        <NotificacionesHeader />

        {error && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
          >
            <div className="flex items-center gap-2">
              <AlertCircle size={18} className="shrink-0 text-red-600" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => void recargarNotificaciones()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-semibold text-red-700 hover:bg-red-100"
            >
              <RefreshCw size={14} />
              Reintentar
            </button>
          </div>
        )}

        <NotificacionesStats indicadores={indicadores} />

        <section
          aria-label="Controles de notificaciones"
          className="rounded-[20px] border border-[#E0E8F3] bg-white p-4 shadow-sm"
        >
          <NotificacionesTabs
            vista={vista}
            indicadores={indicadores}
            onChange={setVista}
            onMarcarTodasComoLeidas={() => void marcarTodasComoLeidas()}
          />

          <NotificacionesFilters
            filtros={filtros}
            onChange={setFiltros}
            onLimpiarFiltros={limpiarFiltros}
          />
        </section>

        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="text-base font-bold text-[#14285B] sm:text-lg">
            {vista === "SIN_LEER"
              ? "Notificaciones sin leer"
              : vista === "INCIDENCIAS"
                ? "Incidencias del sistema"
                : "Todas las notificaciones"}
          </h2>

          <span aria-live="polite" className="text-[13px] text-[#64748B]">
            {cantidadResultados}{" "}
            {cantidadResultados === 1 ? "notificación" : "notificaciones"}
          </span>
        </div>

        {cargando ? (
          <div
            role="status"
            className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-[20px] border border-[#E0E8F3] bg-white p-6"
          >
            <LoaderCircle size={30} className="animate-spin text-[#0755D8]" />
            <p className="text-sm text-[#64748B]">
              Cargando tus notificaciones...
            </p>
          </div>
        ) : cantidadResultados > 0 ? (
          <section
            aria-label="Listado de notificaciones"
            className="space-y-4"
          >
            {notificacionesAgrupadas.map((grupo) => (
              <section key={grupo.fecha} className="space-y-3">
                <div className="flex items-center gap-3 px-1">
                  <h3 className="shrink-0 text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                    {grupo.fecha}
                  </h3>
                  <div
                    aria-hidden="true"
                    className="h-px flex-1 bg-[#E0E8F3]"
                  />
                </div>

                <div className="space-y-3">
                  {grupo.notificaciones.map((notificacion) => (
                    <NotificacionCard
                      key={notificacion.id}
                      notificacion={notificacion}
                      ahora={ahora}
                      onMarcarComoLeida={(id) => void marcarComoLeida(id)}
                      onMarcarComoNoLeida={(id) => void marcarComoNoLeida(id)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </section>
        ) : (
          <NotificacionesEmptyState
            vista={vista}
            hayFiltros={hayFiltros}
            onLimpiarFiltros={limpiarFiltros}
            onVerTodas={() => setVista("TODAS")}
          />
        )}
      </div>
    </div>
  );
}