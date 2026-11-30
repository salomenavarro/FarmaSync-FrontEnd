"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useSolicitudes } from "../hooks/useSolicitudes";

import SolicitudesHeader from "./SolicitudesHeader";
import SolicitudesIndicadores from "./SolicitudesIndicadores";
import SolicitudesFilters from "./SolicitudesFilters";
import SolicitudesTable from "./SolicitudesTable";
import SolicitudDetalle from "./SolicitudDetalle";

interface SolicitudesViewProps {
  codigoInicial?: string;
}

export default function SolicitudesView({
  codigoInicial = "",
}: SolicitudesViewProps) {
  const {
    filas,
    indicadores,
    indicadoresSla,
    filtros,
    cargando,
    error,
    hayFiltrosActivos,
    solicitudSeleccionada,
    procesandoAccion,
    actualizarFiltro,
    restablecerFiltros,
    seleccionarSolicitud,
    cerrarDetalle,
    recargarSolicitudes,
    alistarSolicitud,
    rechazarSolicitud,
  } = useSolicitudes(codigoInicial);

  return (
    <div
      className="
        mx-auto flex w-full min-w-0
        max-w-[1600px] flex-col gap-4
        p-3 sm:p-5 lg:p-6
      "
    >
      {/* ENCABEZADO PRINCIPAL */}
      <SolicitudesHeader />

      {/* ALERTA DE ERROR DE CONEXIÓN */}
      {error && (
        <div
          role="alert"
          className="
            flex flex-wrap items-center justify-between gap-3
            rounded-xl border border-red-200
            bg-red-50 px-4 py-3
          "
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              size={18}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-red-600"
            />
            <p className="text-xs leading-relaxed text-red-800">{error}</p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => void recargarSolicitudes()}
            className="h-8 gap-1.5 rounded-lg border-red-200 bg-white px-3 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <RefreshCw size={13} aria-hidden="true" />
            Reintentar
          </Button>
        </div>
      )}

      {/* INDICADORES Y SEMÁFORO SLA */}
      <SolicitudesIndicadores
        indicadores={indicadores}
        indicadoresSla={indicadoresSla}
      />

      {/* BUSCADOR Y FILTROS */}
      <SolicitudesFilters
        filtros={filtros}
        hayFiltrosActivos={hayFiltrosActivos}
        totalResultados={filas.length}
        actualizarFiltro={actualizarFiltro}
        restablecerFiltros={restablecerFiltros}
      />

      {/* TABLA DE SOLICITUDES */}
      <SolicitudesTable
        filas={filas}
        cargando={cargando}
        hayFiltrosActivos={hayFiltrosActivos}
        seleccionarSolicitud={seleccionarSolicitud}
        restablecerFiltros={restablecerFiltros}
      />

      {/* VENTANA DE DETALLE */}
      {solicitudSeleccionada && (
        <SolicitudDetalle
          key={solicitudSeleccionada.id}
          solicitud={solicitudSeleccionada}
          cerrarDetalle={cerrarDetalle}
          procesando={procesandoAccion}
          onAlistar={alistarSolicitud}
          onRechazar={rechazarSolicitud}
        />
      )}
    </div>
  );
}