"use client";

import { useState } from "react";

import {
  TriangleAlert,
  PackageX,
  PackageMinus,
  Search,
  Building2,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

import type {
  AlertaStock,
  SedeFarmacia,
  NivelAlerta,
} from "../types";

// =========================================================
// PROPIEDADES DEL COMPONENTE
// =========================================================

interface AlertasTableProps {
  alertas: AlertaStock[];
  sedes: SedeFarmacia[];
}

type FiltroNivel = "TODAS" | NivelAlerta;

const ALERTAS_POR_PAGINA = 10;

// =========================================================
// NORMALIZAR TEXTO
// =========================================================

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// =========================================================
// TABLA DE ALERTAS DE STOCK
// =========================================================

export default function AlertasTable({
  alertas,
  sedes,
}: AlertasTableProps) {

  const [busqueda, setBusqueda] = useState("");

  const [filtroNivel, setFiltroNivel] =
    useState<FiltroNivel>("TODAS");

  const [filtroSede, setFiltroSede] =
    useState("TODAS");

  const [pagina, setPagina] = useState(1);

  // =======================================================
  // OBTENER NOMBRE DE LA SEDE
  // =======================================================

  function obtenerSede(sedeId: number): string {
    return (
      sedes.find((sede) => sede.id === sedeId)?.nombre ??
      "Sede no identificada"
    );
  }

  // =======================================================
  // FILTRAR Y ORDENAR ALERTAS
  // =======================================================

  const textoBusqueda = normalizarTexto(busqueda);

  const alertasFiltradas = alertas
    .filter((alerta) => {

      const coincideBusqueda = [
        alerta.medicamento,
        obtenerSede(alerta.sedeId),
      ].some((texto) =>
        normalizarTexto(texto).includes(textoBusqueda)
      );

      const coincideNivel =
        filtroNivel === "TODAS" ||
        alerta.nivel === filtroNivel;

      const coincideSede =
        filtroSede === "TODAS" ||
        String(alerta.sedeId) === filtroSede;

      return (
        coincideBusqueda &&
        coincideNivel &&
        coincideSede
      );
    })
    .sort((a, b) => {

      if (a.nivel !== b.nivel) {
        return a.nivel === "CRITICO" ? -1 : 1;
      }

      return (
        a.unidadesDisponibles -
        b.unidadesDisponibles
      );
    });

  // =======================================================
  // PAGINACIÓN
  // =======================================================

  const totalPaginas = Math.max(
    1,
    Math.ceil(
      alertasFiltradas.length / ALERTAS_POR_PAGINA
    )
  );

  const paginaActual = Math.min(
    pagina,
    totalPaginas
  );

  const inicio =
    (paginaActual - 1) * ALERTAS_POR_PAGINA;

  const alertasVisibles = alertasFiltradas.slice(
    inicio,
    inicio + ALERTAS_POR_PAGINA
  );

  const hayFiltros =
    busqueda.trim() !== "" ||
    filtroNivel !== "TODAS" ||
    filtroSede !== "TODAS";

  function limpiarFiltros() {
    setBusqueda("");
    setFiltroNivel("TODAS");
    setFiltroSede("TODAS");
    setPagina(1);
  }

  // =======================================================
  // CONTENIDO PRINCIPAL
  // =======================================================

  return (
    <section
      aria-labelledby="titulo-tabla-alertas"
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
              rounded-xl bg-[#FFF4E0]
              text-[#D97706]
            "
          >
            <TriangleAlert
              size={22}
              aria-hidden="true"
            />
          </div>

          <div>

            <h2
              id="titulo-tabla-alertas"
              className="text-base font-bold text-[#14285B]"
            >
              Alertas de desabastecimiento
            </h2>

            <p className="mt-1 text-xs text-[#64748B]">
              Consulta los medicamentos con disponibilidad
              crítica o stock bajo por sede.
            </p>

          </div>

        </div>

      </div>

      {/* BUSCADOR Y FILTROS */}

      <div
        className="
          flex flex-col gap-3
          border-b border-[#E3EBF5]
          p-5 xl:flex-row xl:items-center
        "
      >

        {/* BUSCADOR */}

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
            aria-label="Buscar medicamento o sede"
            placeholder="Buscar medicamento o sede..."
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

        {/* FILTRO POR SEDE */}

        <div className="relative w-full xl:w-56">

          <Building2
            size={16}
            aria-hidden="true"
            className="
              pointer-events-none absolute
              left-3 top-1/2
              -translate-y-1/2 text-[#64748B]
            "
          />

          <select
            value={filtroSede}
            aria-label="Filtrar alertas por sede"
            onChange={(event) => {
              setFiltroSede(event.target.value);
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

            <option value="TODAS">
              Todas las sedes
            </option>

            {sedes.map((sede) => (
              <option
                key={sede.id}
                value={String(sede.id)}
              >
                {sede.nombre}
              </option>
            ))}

          </select>

        </div>

        {/* FILTRO POR NIVEL */}

        <div className="relative w-full xl:w-48">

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
            value={filtroNivel}
            aria-label="Filtrar por nivel de alerta"
            onChange={(event) => {
              setFiltroNivel(
                event.target.value as FiltroNivel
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

            <option value="TODAS">
              Todos los niveles
            </option>

            <option value="CRITICO">
              Crítico
            </option>

            <option value="BAJO">
              Stock bajo
            </option>

          </select>

        </div>

        {/* LIMPIAR FILTROS */}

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
          {alertasFiltradas.length} de{" "}
          {alertas.length} alertas
        </p>

      </div>

      {/* TABLA DE ALERTAS */}

      {alertasVisibles.length > 0 ? (

        <div className="overflow-x-auto">

          <table className="w-full min-w-[700px] text-left">

            <thead className="bg-[#F5F8FC]">

              <tr className="text-xs font-semibold text-[#64748B]">

                <th scope="col" className="px-5 py-4">
                  Medicamento
                </th>

                <th scope="col" className="px-5 py-4">
                  Sede de farmacia
                </th>

                <th scope="col" className="px-5 py-4">
                  Unidades disponibles
                </th>

                <th scope="col" className="px-5 py-4">
                  Nivel de alerta
                </th>

              </tr>

            </thead>

            <tbody className="divide-y divide-[#E3EBF5]">

              {alertasVisibles.map((alerta) => {

                const critica =
                  alerta.nivel === "CRITICO";

                const Icono = critica
                  ? PackageX
                  : PackageMinus;

                return (
                  <tr
                    key={alerta.id}
                    className="
                      transition-colors
                      hover:bg-[#F8FAFC]
                    "
                  >

                    {/* MEDICAMENTO */}

                    <td className="px-5 py-4">

                      <div className="flex items-center gap-3">

                        <div
                          className={`
                            flex h-10 w-10 shrink-0
                            items-center justify-center
                            rounded-xl
                            ${
                              critica
                                ? "bg-[#FEE2E2] text-[#DC2626]"
                                : "bg-[#FEF3C7] text-[#B45309]"
                            }
                          `}
                        >

                          <Icono
                            size={20}
                            aria-hidden="true"
                          />

                        </div>

                        <span className="text-sm font-semibold text-[#14285B]">
                          {alerta.medicamento}
                        </span>

                      </div>

                    </td>

                    {/* SEDE */}

                    <td className="px-5 py-4">

                      <div className="flex items-center gap-2">

                        <Building2
                          size={16}
                          aria-hidden="true"
                          className="shrink-0 text-[#94A3B8]"
                        />

                        <span className="text-sm text-[#64748B]">
                          {obtenerSede(alerta.sedeId)}
                        </span>

                      </div>

                    </td>

                    {/* UNIDADES DISPONIBLES */}

                    <td className="px-5 py-4">

                      <span
                        className={`
                          text-sm font-bold
                          ${
                            critica
                              ? "text-[#DC2626]"
                              : "text-[#B45309]"
                          }
                        `}
                      >
                        {alerta.unidadesDisponibles}
                      </span>

                      <span className="ml-1 text-xs text-[#64748B]">
                        {alerta.unidadesDisponibles === 1
                          ? "unidad"
                          : "unidades"}
                      </span>

                    </td>

                    {/* NIVEL DE ALERTA */}

                    <td className="px-5 py-4">

                      <span
                        className={`
                          inline-flex items-center gap-2
                          rounded-full px-3 py-1.5
                          text-xs font-semibold
                          ${
                            critica
                              ? "bg-[#FEE2E2] text-[#B91C1C]"
                              : "bg-[#FEF3C7] text-[#92400E]"
                          }
                        `}
                      >

                        <span
                          aria-hidden="true"
                          className={`
                            h-2 w-2 rounded-full
                            ${
                              critica
                                ? "bg-[#DC2626]"
                                : "bg-[#D97706]"
                            }
                          `}
                        />

                        {critica
                          ? "Crítico"
                          : "Stock bajo"}

                      </span>

                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

        </div>

      ) : (

        /* ESTADO VACÍO */

        <div className="px-5 py-14 text-center">

          <div
            className={`
              mx-auto flex h-16 w-16
              items-center justify-center
              rounded-2xl
              ${
                hayFiltros
                  ? "bg-[#EFF6FF] text-[#0755D8]"
                  : "bg-[#F0FDF4] text-[#059669]"
              }
            `}
          >

            {hayFiltros ? (
              <Search size={30} aria-hidden="true" />
            ) : (
              <CheckCircle2
                size={30}
                aria-hidden="true"
              />
            )}

          </div>

          <h3 className="mt-4 text-sm font-bold text-[#14285B]">
            {hayFiltros
              ? "No se encontraron resultados"
              : "No hay alertas de stock"}
          </h3>

          <p className="mt-2 text-xs text-[#64748B]">
            {hayFiltros
              ? "Intenta modificar la búsqueda o los filtros."
              : "No se registran alertas de desabastecimiento."}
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

      {alertasFiltradas.length > 0 && (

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
              inicio + ALERTAS_POR_PAGINA,
              alertasFiltradas.length
            )}{" "}
            de {alertasFiltradas.length} alertas
          </p>

          <div className="flex items-center gap-3">

            <button
              type="button"
              aria-label="Página anterior"
              disabled={paginaActual === 1}
              onClick={() =>
                setPagina(paginaActual - 1)
              }
              className="
                cursor-pointer rounded-lg
                border border-[#DCE5F0]
                p-2 text-[#355784]
                hover:bg-[#EFF6FF]
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >

              <ChevronLeft
                size={18}
                aria-hidden="true"
              />

            </button>

            <span className="text-xs font-semibold text-[#355784]">
              {paginaActual} / {totalPaginas}
            </span>

            <button
              type="button"
              aria-label="Página siguiente"
              disabled={paginaActual === totalPaginas}
              onClick={() =>
                setPagina(paginaActual + 1)
              }
              className="
                cursor-pointer rounded-lg
                border border-[#DCE5F0]
                p-2 text-[#355784]
                hover:bg-[#EFF6FF]
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >

              <ChevronRight
                size={18}
                aria-hidden="true"
              />

            </button>

          </div>

        </div>

      )}

    </section>
  );
}