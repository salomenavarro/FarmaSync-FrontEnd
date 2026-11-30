"use client";

import { useState } from "react";

import {
  Building2,
  Search,
  MapPin,
  UsersRound,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import type {
  SedeFarmacia,
  Farmaceutico,
} from "../types";

// =========================================================
// PROPIEDADES DEL COMPONENTE
// =========================================================

interface SedesTableProps {
  sedes: SedeFarmacia[];
  farmaceuticos: Farmaceutico[];
}

type FiltroEstado = "TODAS" | "ACTIVAS" | "INACTIVAS";

const SEDES_POR_PAGINA = 10;

// =========================================================
// NORMALIZAR TEXTO PARA LAS BÚSQUEDAS
// =========================================================

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// =========================================================
// TABLA DE SEDES DE FARMACIA
// =========================================================

export default function SedesTable({
  sedes,
  farmaceuticos,
}: SedesTableProps) {

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] =
    useState<FiltroEstado>("TODAS");

  const [pagina, setPagina] = useState(1);

  // =======================================================
  // FILTRAR SEDES
  // =======================================================

  const textoBusqueda = normalizarTexto(busqueda);

  const sedesFiltradas = sedes.filter((sede) => {

    const coincideBusqueda = [
      sede.nombre,
      sede.direccion,
      sede.ciudad,
    ].some((texto) =>
      normalizarTexto(texto).includes(textoBusqueda)
    );

    const coincideEstado =
      filtroEstado === "TODAS" ||
      (filtroEstado === "ACTIVAS" && sede.activa) ||
      (filtroEstado === "INACTIVAS" && !sede.activa);

    return coincideBusqueda && coincideEstado;
  });

  // =======================================================
  // PAGINACIÓN
  // =======================================================

  const totalPaginas = Math.max(
    1,
    Math.ceil(sedesFiltradas.length / SEDES_POR_PAGINA)
  );

  const paginaActual = Math.min(pagina, totalPaginas);

  const inicio = (paginaActual - 1) * SEDES_POR_PAGINA;

  const sedesVisibles = sedesFiltradas.slice(
    inicio,
    inicio + SEDES_POR_PAGINA
  );

  const hayFiltros =
    busqueda.trim() !== "" || filtroEstado !== "TODAS";

  function limpiarFiltros() {
    setBusqueda("");
    setFiltroEstado("TODAS");
    setPagina(1);
  }

  // =======================================================
  // CONTAR FARMACÉUTICOS ASIGNADOS
  // =======================================================

  function contarFarmaceuticos(sedeId: number): number {
    return farmaceuticos.filter(
      (farmaceutico) => farmaceutico.sedeId === sedeId
    ).length;
  }

  return (
    <section
      aria-labelledby="titulo-tabla-sedes"
      className="
        min-w-0 overflow-hidden
        rounded-[20px]
        border border-[#E3EBF5]
        bg-white shadow-sm
      "
    >

      {/* ENCABEZADO */}

      <div className="border-b border-[#E3EBF5] p-5">

        <div className="flex items-center gap-3">

          <div
            className="
              flex h-11 w-11 shrink-0
              items-center justify-center
              rounded-xl bg-[#EFF6FF]
              text-[#0755D8]
            "
          >
            <Building2 size={22} aria-hidden="true" />
          </div>

          <div>

            <h2
              id="titulo-tabla-sedes"
              className="text-base font-bold text-[#14285B]"
            >
              Sedes de farmacia
            </h2>

            <p className="mt-1 text-xs text-[#64748B]">
              Consulta las sedes registradas y su información.
            </p>

          </div>

        </div>

      </div>

      {/* BUSCADOR Y FILTROS */}

      <div
        className="
          flex flex-col gap-3
          border-b border-[#E3EBF5]
          p-5 lg:flex-row lg:items-center
        "
      >

        <div className="relative min-w-0 flex-1">

          <Search
            size={18}
            aria-hidden="true"
            className="
              pointer-events-none absolute
              left-3 top-1/2
              -translate-y-1/2 text-[#64748B]
            "
          />

          <input
            type="search"
            value={busqueda}
            aria-label="Buscar sede de farmacia"
            placeholder="Buscar por nombre, dirección o ciudad..."
            onChange={(event) => {
              setBusqueda(event.target.value);
              setPagina(1);
            }}
            className="
              w-full rounded-xl
              border border-[#DCE5F0]
              bg-[#F8FAFC]
              py-3 pl-10 pr-4
              text-sm text-[#14285B]
              outline-none
              placeholder:text-[#94A3B8]
              focus:border-[#0755D8]
              focus:ring-2 focus:ring-[#0755D8]/10
            "
          />

        </div>

        <div className="relative w-full lg:w-48">

          <Filter
            size={16}
            aria-hidden="true"
            className="
              pointer-events-none absolute
              left-3 top-1/2
              -translate-y-1/2 text-[#64748B]
            "
          />

          <select
            value={filtroEstado}
            aria-label="Filtrar sedes por estado"
            onChange={(event) => {
              setFiltroEstado(
                event.target.value as FiltroEstado
              );
              setPagina(1);
            }}
            className="
              w-full cursor-pointer
              rounded-xl border border-[#DCE5F0]
              bg-[#F8FAFC]
              py-3 pl-9 pr-3
              text-sm text-[#14285B]
              outline-none
              focus:border-[#0755D8]
              focus:ring-2 focus:ring-[#0755D8]/10
            "
          >
            <option value="TODAS">Todos los estados</option>
            <option value="ACTIVAS">Activas</option>
            <option value="INACTIVAS">Inactivas</option>
          </select>

        </div>

        {hayFiltros && (
          <button
            type="button"
            onClick={limpiarFiltros}
            className="
              inline-flex cursor-pointer
              items-center justify-center gap-2
              rounded-xl border border-[#DCE5F0]
              px-4 py-3
              text-sm font-semibold text-[#64748B]
              hover:bg-[#F1F5F9]
            "
          >
            <X size={16} aria-hidden="true" />
            Limpiar
          </button>
        )}

      </div>

      {/* CANTIDAD DE RESULTADOS */}

      <div className="px-5 py-3">

        <p
          role="status"
          className="text-xs font-medium text-[#64748B]"
        >
          {sedesFiltradas.length} de {sedes.length} sedes
        </p>

      </div>

      {/* TABLA */}

      {sedesVisibles.length > 0 ? (

        <div className="overflow-x-auto">

          <table className="w-full min-w-[750px] text-left">

            <thead className="bg-[#F5F8FC]">

              <tr className="text-xs font-semibold text-[#64748B]">

                <th scope="col" className="px-5 py-4">
                  Sede
                </th>

                <th scope="col" className="px-5 py-4">
                  Dirección
                </th>

                <th scope="col" className="px-5 py-4">
                  Ciudad
                </th>

                <th scope="col" className="px-5 py-4">
                  Farmacéuticos
                </th>

                <th scope="col" className="px-5 py-4">
                  Estado
                </th>

              </tr>

            </thead>

            <tbody className="divide-y divide-[#E3EBF5]">

              {sedesVisibles.map((sede) => (

                <tr
                  key={sede.id}
                  className="transition-colors hover:bg-[#F8FAFC]"
                >

                  {/* NOMBRE DE LA SEDE */}

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-3">

                      <div
                        className="
                          flex h-10 w-10 shrink-0
                          items-center justify-center
                          rounded-xl bg-[#EFF6FF]
                          text-[#0755D8]
                        "
                      >
                        <Building2
                          size={19}
                          aria-hidden="true"
                        />
                      </div>

                      <span className="text-sm font-semibold text-[#14285B]">
                        {sede.nombre}
                      </span>

                    </div>

                  </td>

                  {/* DIRECCIÓN */}

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-2">

                      <MapPin
                        size={16}
                        aria-hidden="true"
                        className="shrink-0 text-[#94A3B8]"
                      />

                      <span className="text-sm text-[#64748B]">
                        {sede.direccion}
                      </span>

                    </div>

                  </td>

                  {/* CIUDAD */}

                  <td className="px-5 py-4 text-sm text-[#64748B]">
                    {sede.ciudad}
                  </td>

                  {/* FARMACÉUTICOS ASIGNADOS */}

                  <td className="px-5 py-4">

                    <span
                      className="
                        inline-flex items-center gap-2
                        rounded-lg bg-[#EFF6FF]
                        px-3 py-1.5
                        text-xs font-semibold text-[#0755D8]
                      "
                    >

                      <UsersRound
                        size={15}
                        aria-hidden="true"
                      />

                      {contarFarmaceuticos(sede.id)}

                    </span>

                  </td>

                  {/* ESTADO */}

                  <td className="px-5 py-4">

                    <span
                      className={`
                        inline-flex items-center gap-2
                        rounded-full px-3 py-1.5
                        text-xs font-semibold
                        ${
                          sede.activa
                            ? "bg-[#DCFCE7] text-[#047857]"
                            : "bg-[#FEE2E2] text-[#B91C1C]"
                        }
                      `}
                    >

                      <span
                        aria-hidden="true"
                        className={`
                          h-2 w-2 rounded-full
                          ${
                            sede.activa
                              ? "bg-[#059669]"
                              : "bg-[#DC2626]"
                          }
                        `}
                      />

                      {sede.activa ? "Activa" : "Inactiva"}

                    </span>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      ) : (

        /* ESTADO VACÍO */

        <div className="px-5 py-14 text-center">

          <div
            className="
              mx-auto flex h-16 w-16
              items-center justify-center
              rounded-2xl bg-[#EFF6FF]
              text-[#0755D8]
            "
          >
            <Building2 size={30} aria-hidden="true" />
          </div>

          <h3 className="mt-4 text-sm font-bold text-[#14285B]">
            {hayFiltros
              ? "No se encontraron resultados"
              : "No hay sedes registradas"}
          </h3>

          <p className="mt-2 text-xs text-[#64748B]">
            {hayFiltros
              ? "Intenta modificar la búsqueda o los filtros."
              : "Las sedes registradas aparecerán aquí."}
          </p>

          {hayFiltros && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="
                mt-4 cursor-pointer rounded-xl
                bg-[#0755D8] px-4 py-2.5
                text-xs font-semibold text-white
                hover:bg-[#0647B8]
              "
            >
              Limpiar filtros
            </button>
          )}

        </div>

      )}

      {/* PAGINACIÓN */}

      {sedesFiltradas.length > 0 && (

        <div
          className="
            flex flex-col items-center
            justify-between gap-3
            border-t border-[#E3EBF5]
            px-5 py-4 sm:flex-row
          "
        >

          <p className="text-xs text-[#64748B]">
            Mostrando {inicio + 1} a{" "}
            {Math.min(
              inicio + SEDES_POR_PAGINA,
              sedesFiltradas.length
            )}{" "}
            de {sedesFiltradas.length} sedes
          </p>

          <div className="flex items-center gap-3">

            <button
              type="button"
              aria-label="Página anterior"
              disabled={paginaActual === 1}
              onClick={() => setPagina(paginaActual - 1)}
              className="
                cursor-pointer rounded-lg
                border border-[#DCE5F0]
                p-2 text-[#355784]
                hover:bg-[#EFF6FF]
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>

            <span className="text-xs font-semibold text-[#355784]">
              {paginaActual} / {totalPaginas}
            </span>

            <button
              type="button"
              aria-label="Página siguiente"
              disabled={paginaActual === totalPaginas}
              onClick={() => setPagina(paginaActual + 1)}
              className="
                cursor-pointer rounded-lg
                border border-[#DCE5F0]
                p-2 text-[#355784]
                hover:bg-[#EFF6FF]
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>

          </div>

        </div>

      )}

    </section>
  );
}