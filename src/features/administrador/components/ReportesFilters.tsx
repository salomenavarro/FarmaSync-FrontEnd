"use client";

import { useState } from "react";

import {
  Filter,
  RotateCcw,
  Building2,
  CalendarDays,
  Info,
  AlertCircle,
  Loader2,
} from "lucide-react";

import type {
  FiltroReporteEps,
  SedeFarmacia,
} from "../types";

// =========================================================
// TIPOS
// =========================================================

interface ReportesFiltersProps {
  sedes: SedeFarmacia[];
  filtros: FiltroReporteEps;
  onAplicar: (filtros: FiltroReporteEps) => void;
  cargando?: boolean;
}

// =========================================================
// COMPONENTE DE FILTROS
// =========================================================

export default function ReportesFilters({
  sedes,
  filtros,
  onAplicar,
  cargando = false,
}: ReportesFiltersProps) {

  const [sedeId, setSedeId] = useState(
    filtros.sedeId?.toString() ?? ""
  );

  const [fechaInicio, setFechaInicio] = useState(
    filtros.fechaInicio ?? ""
  );

  const [fechaFin, setFechaFin] = useState(
    filtros.fechaFin ?? ""
  );

  const [error, setError] = useState("");

  // =======================================================
  // APLICAR FILTROS
  // =======================================================

  function aplicarFiltros(
    evento: React.FormEvent<HTMLFormElement>
  ) {
    evento.preventDefault();

    if (cargando) return;

    setError("");

    if (
      fechaInicio &&
      fechaFin &&
      fechaInicio > fechaFin
    ) {
      setError(
        "La fecha inicial no puede ser posterior a la fecha final."
      );

      return;
    }

    onAplicar({
      sedeId: sedeId ? Number(sedeId) : undefined,
      fechaInicio: fechaInicio || undefined,
      fechaFin: fechaFin || undefined,
    });
  }

  // =======================================================
  // LIMPIAR FILTROS
  // =======================================================

  function limpiarFiltros() {
    if (cargando) return;

    setSedeId("");
    setFechaInicio("");
    setFechaFin("");
    setError("");

    onAplicar({});
  }

  // =======================================================
  // ESTILOS REUTILIZABLES
  // =======================================================

  const estiloCampo = `
    h-11 w-full min-w-0 rounded-xl
    border border-[#DCE5F1]
    bg-[#F8FAFD] px-3
    text-sm text-[#14285B]
    outline-none transition
    focus:border-[#0755D8]
    focus:ring-2 focus:ring-[#0755D8]/10
    disabled:cursor-not-allowed
    disabled:opacity-60
  `;

  const estiloLabel = `
    mb-2 flex items-center gap-2
    text-sm font-semibold text-[#34496B]
  `;

  return (
    <section
      aria-label="Filtros del reporte"
      className="
        rounded-[20px]
        border border-[#E3EBF5]
        bg-white p-4 sm:p-5
        shadow-[0_4px_16px_rgba(15,42,117,0.04)]
      "
    >

      {/* ENCABEZADO */}

      <div className="mb-5 flex items-center gap-3">

        <div
          className="
            flex h-12 w-12 shrink-0
            items-center justify-center
            rounded-xl bg-[#E8F1FF]
            text-[#0755D8]
          "
        >
          <Filter size={23} aria-hidden="true" />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#14285B]">
            Filtros del reporte
          </h2>

          <p className="mt-1 text-sm text-[#64748B]">
            Personaliza la información que deseas consultar.
          </p>
        </div>

      </div>

      {/* FORMULARIO */}

      <form onSubmit={aplicarFiltros}>

        <fieldset
          disabled={cargando}
          className="
            grid min-w-0 grid-cols-1
            gap-4 md:grid-cols-3
          "
        >

          {/* SEDE DE FARMACIA */}

          <div className="min-w-0">

            <label
              htmlFor="reporte-sede"
              className={estiloLabel}
            >
              <Building2
                size={16}
                aria-hidden="true"
              />

              Sede de farmacia
            </label>

            <select
              id="reporte-sede"
              value={sedeId}
              onChange={(evento) => {
                setSedeId(evento.target.value);
                setError("");
              }}
              className={estiloCampo}
            >
              <option value="">
                Todas las sedes
              </option>

              {sedes.map((sede) => (
                <option
                  key={sede.id}
                  value={sede.id}
                >
                  {sede.nombre}
                </option>
              ))}
            </select>

          </div>

          {/* FECHA INICIAL */}

          <div className="min-w-0">

            <label
              htmlFor="reporte-fecha-inicio"
              className={estiloLabel}
            >
              <CalendarDays
                size={16}
                aria-hidden="true"
              />

              Fecha inicial
            </label>

            <input
              id="reporte-fecha-inicio"
              type="date"
              value={fechaInicio}
              onChange={(evento) => {
                setFechaInicio(evento.target.value);
                setError("");
              }}
              className={estiloCampo}
            />

          </div>

          {/* FECHA FINAL */}

          <div className="min-w-0">

            <label
              htmlFor="reporte-fecha-fin"
              className={estiloLabel}
            >
              <CalendarDays
                size={16}
                aria-hidden="true"
              />

              Fecha final
            </label>

            <input
              id="reporte-fecha-fin"
              type="date"
              value={fechaFin}
              onChange={(evento) => {
                setFechaFin(evento.target.value);
                setError("");
              }}
              className={estiloCampo}
            />

          </div>

        </fieldset>

        {/* MENSAJE DE VALIDACIÓN */}

        {error && (
          <div
            role="alert"
            className="
              mt-4 flex items-start gap-2
              rounded-xl border border-red-200
              bg-red-50 p-3 text-sm text-red-700
            "
          >
            <AlertCircle
              size={18}
              className="shrink-0"
              aria-hidden="true"
            />

            <span>{error}</span>
          </div>
        )}

        {/* BOTONES */}

        <div
          className="
            mt-5 flex flex-col gap-3
            sm:flex-row sm:justify-end
          "
        >

          <button
            type="button"
            onClick={limpiarFiltros}
            disabled={cargando}
            className="
              inline-flex min-h-11
              items-center justify-center gap-2
              rounded-xl border border-[#DCE5F1]
              bg-white px-4 py-2.5
              text-sm font-semibold text-[#526582]
              transition hover:bg-[#F5F9FF]
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            <RotateCcw
              size={17}
              aria-hidden="true"
            />

            Limpiar filtros
          </button>

          <button
            type="submit"
            disabled={cargando}
            className="
              inline-flex min-h-11
              items-center justify-center gap-2
              rounded-xl bg-[#0755D8]
              px-5 py-2.5
              text-sm font-semibold text-white
              shadow-sm transition
              hover:bg-[#0648B8]
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >

            {cargando ? (
              <Loader2
                size={17}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Filter
                size={17}
                aria-hidden="true"
              />
            )}

            {cargando
              ? "Consultando..."
              : "Aplicar filtros"}

          </button>

        </div>

      </form>

      {/* INFORMACIÓN SOBRE LOS FILTROS */}

      <div
        className="
          mt-5 flex items-start gap-2
          border-t border-[#E3EBF5] pt-4
        "
      >
        <Info
          size={16}
          className="mt-0.5 shrink-0 text-[#64748B]"
          aria-hidden="true"
        />

        <p className="text-xs leading-relaxed text-[#64748B]">
          El rango de fechas aplica a las reservas
          registradas según la fecha UTC. Los indicadores
          de inventario y personal reflejan su estado
          actual. El indicador de sedes corresponde al
          total de sedes activas de la red.
        </p>

      </div>

    </section>
  );
}