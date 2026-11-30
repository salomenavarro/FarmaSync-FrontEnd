"use client";

import { useState } from "react";

import {
  UsersRound,
  UserPlus,
  Pencil,
  UserCheck,
  UserX,
  Search,
  ChevronLeft,
  ChevronRight,
  Building2,
  Filter,
  X,
} from "lucide-react";

import type {
  Farmaceutico,
  SedeFarmacia,
  EstadoFarmaceutico,
} from "../types";

// =========================================================
// TIPOS
// =========================================================

type FarmaceuticosTableProps = {
  farmaceuticos: Farmaceutico[];
  sedes: SedeFarmacia[];
  onCrear: () => void;
  onEditar: (farmaceutico: Farmaceutico) => void;
  onCambiarEstado: (farmaceutico: Farmaceutico) => void;
  vistaCompleta?: boolean;
};

// =========================================================
// ESTILOS REUTILIZABLES
// =========================================================

const FILTER_STYLE = `
  w-full rounded-xl border border-[#E3EBF5]
  bg-[#F8FAFD] py-2.5 pl-10 pr-3
  text-sm text-[#14285B]
  outline-none transition-colors
  focus:border-[#0755D8]
  focus:ring-2 focus:ring-[#0755D8]/10
`;

// =========================================================
// TABLA DE FARMACÉUTICOS
// =========================================================

export default function FarmaceuticosTable({
  farmaceuticos,
  sedes,
  onCrear,
  onEditar,
  onCambiarEstado,
  vistaCompleta = false,
}: FarmaceuticosTableProps) {
  const [busqueda, setBusqueda] = useState("");
  const [pagina, setPagina] = useState(1);

  const [filtroSede, setFiltroSede] =
    useState("TODAS");

  const [filtroEstado, setFiltroEstado] =
    useState<EstadoFarmaceutico | "TODOS">("TODOS");

  const registrosPorPagina = vistaCompleta ? 10 : 4;

  // =======================================================
  // OBTENER NOMBRE DE LA SEDE
  // =======================================================

  function obtenerSede(sedeId: number) {
    return (
      sedes.find((sede) => sede.id === sedeId)?.nombre ??
      "Sin sede asignada"
    );
  }

  // =======================================================
  // NORMALIZAR TEXTO DE BÚSQUEDA
  // =======================================================

  function normalizarTexto(texto: string) {
    return texto
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  // =======================================================
  // BÚSQUEDA Y FILTROS
  // =======================================================

  const farmaceuticosFiltrados = farmaceuticos.filter(
    (farmaceutico) => {
      const texto = normalizarTexto(busqueda);

      const nombreCompleto = normalizarTexto(
        `${farmaceutico.nombres} ${farmaceutico.apellidos}`
      );

      const coincideBusqueda =
        nombreCompleto.includes(texto) ||
        normalizarTexto(farmaceutico.correo).includes(texto) ||
        farmaceutico.numeroDocumento.includes(texto) ||
        normalizarTexto(
          obtenerSede(farmaceutico.sedeId)
        ).includes(texto);

      const coincideSede =
        filtroSede === "TODAS" ||
        farmaceutico.sedeId === Number(filtroSede);

      const coincideEstado =
        filtroEstado === "TODOS" ||
        farmaceutico.estado === filtroEstado;

      return (
        coincideBusqueda &&
        coincideSede &&
        coincideEstado
      );
    }
  );

  const hayFiltros =
    busqueda.trim() !== "" ||
    filtroSede !== "TODAS" ||
    filtroEstado !== "TODOS";

  function limpiarFiltros() {
    setBusqueda("");
    setFiltroSede("TODAS");
    setFiltroEstado("TODOS");
    setPagina(1);
  }

  // =======================================================
  // PAGINACIÓN
  // =======================================================

  const totalPaginas = Math.max(
    1,
    Math.ceil(
      farmaceuticosFiltrados.length / registrosPorPagina
    )
  );

  const paginaActual = Math.min(pagina, totalPaginas);

  const inicio =
    (paginaActual - 1) * registrosPorPagina;

  const farmaceuticosVisibles =
    farmaceuticosFiltrados.slice(
      inicio,
      inicio + registrosPorPagina
    );

  return (
    <section
      className="
        min-w-0 rounded-[20px]
        border border-[#E3EBF5]
        bg-white p-4
        shadow-[0_4px_16px_rgba(15,42,117,0.04)]
        sm:p-5
      "
    >

      {/* ENCABEZADO */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F1FF] text-[#0755D8]">
            <UsersRound size={22} aria-hidden="true" />
          </div>

          <div>
            <h2 className="text-base font-bold text-[#14285B]">
              {vistaCompleta
                ? "Listado de farmacéuticos"
                : "Gestión de empleados"}
            </h2>

            <p className="mt-0.5 text-xs text-[#64748B]">
              Administra los farmacéuticos de la EPS
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={onCrear}
          className="
            inline-flex cursor-pointer items-center
            justify-center gap-2 rounded-xl
            bg-[#0755D8] px-4 py-2.5
            text-xs font-semibold text-white
            transition-colors hover:bg-[#0647B8]
            focus-visible:outline-2
            focus-visible:outline-offset-2
            focus-visible:outline-[#0755D8]
          "
        >
          <UserPlus size={17} aria-hidden="true" />
          Nuevo farmacéutico
        </button>

      </div>

      {/* BUSCADOR Y FILTROS */}

      <div
        className={`mt-5 grid gap-3 ${
          vistaCompleta
            ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr]"
            : "grid-cols-1"
        }`}
      >

        {/* BUSCADOR */}

        <div
          className={`relative ${
            vistaCompleta
              ? "sm:col-span-2 xl:col-span-1"
              : ""
          }`}
        >
          <Search
            size={18}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
          />

          <input
            type="search"
            value={busqueda}
            aria-label="Buscar farmacéuticos"
            onChange={(event) => {
              setBusqueda(event.target.value);
              setPagina(1);
            }}
            placeholder="Buscar farmacéutico o sede..."
            className={`${FILTER_STYLE} placeholder:text-[#64748B]`}
          />
        </div>

        {/* FILTROS EXCLUSIVOS DE LA VISTA COMPLETA */}

        {vistaCompleta && (
          <>

            {/* FILTRO POR SEDE */}

            <div className="relative">

              <Building2
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
              />

              <select
                aria-label="Filtrar por sede"
                value={filtroSede}
                onChange={(event) => {
                  setFiltroSede(event.target.value);
                  setPagina(1);
                }}
                className={`${FILTER_STYLE} cursor-pointer`}
              >
                <option value="TODAS">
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

            {/* FILTRO POR ESTADO */}

            <div className="relative">

              <Filter
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
              />

              <select
                aria-label="Filtrar por estado"
                value={filtroEstado}
                onChange={(event) => {
                  const valor = event.target.value;

                  setFiltroEstado(
                    valor === "ACTIVO" ||
                    valor === "INACTIVO"
                      ? valor
                      : "TODOS"
                  );

                  setPagina(1);
                }}
                className={`${FILTER_STYLE} cursor-pointer`}
              >
                <option value="TODOS">
                  Todos los estados
                </option>

                <option value="ACTIVO">
                  Activos
                </option>

                <option value="INACTIVO">
                  Inactivos
                </option>
              </select>

            </div>

          </>
        )}

      </div>

      {/* RESULTADOS Y LIMPIEZA DE FILTROS */}

      {vistaCompleta && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">

          <p
            aria-live="polite"
            className="text-xs font-medium text-[#64748B]"
          >
            {farmaceuticosFiltrados.length} de{" "}
            {farmaceuticos.length} farmacéuticos
          </p>

          {hayFiltros && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="
                inline-flex cursor-pointer items-center
                gap-1.5 rounded-lg px-2 py-1.5
                text-xs font-semibold text-[#0755D8]
                hover:bg-[#E8F1FF]
              "
            >
              <X size={15} aria-hidden="true" />
              Limpiar filtros
            </button>
          )}

        </div>
      )}

      {/* TABLA */}

      <div className="mt-4 overflow-x-auto">

        <table
          className={`w-full text-left ${
            vistaCompleta
              ? "min-w-[850px]"
              : "min-w-[500px]"
          }`}
        >

          <thead>

            <tr className="border-b border-[#E3EBF5] bg-[#F5F9FF] text-xs font-semibold text-[#526582]">

              <th
                scope="col"
                className="rounded-tl-lg px-3 py-3"
              >
                Nombre
              </th>

              {vistaCompleta && (
                <>
                  <th scope="col" className="px-3 py-3">
                    Documento
                  </th>

                  <th scope="col" className="px-3 py-3">
                    Teléfono
                  </th>
                </>
              )}

              <th scope="col" className="px-3 py-3">
                Sede
              </th>

              <th scope="col" className="px-3 py-3">
                Estado
              </th>

              <th
                scope="col"
                className="rounded-tr-lg px-3 py-3 text-center"
              >
                Acciones
              </th>

            </tr>

          </thead>

          <tbody className="divide-y divide-[#EDF2F8]">

            {farmaceuticosVisibles.map((farmaceutico) => {
              const activo =
                farmaceutico.estado === "ACTIVO";

              const nombreCompleto =
                `${farmaceutico.nombres} ${farmaceutico.apellidos}`;

              return (
                <tr
                  key={farmaceutico.id}
                  className="transition-colors hover:bg-[#F8FAFD]"
                >

                  {/* NOMBRE Y CORREO */}

                  <td className="px-3 py-3.5">

                    <div className="flex items-center gap-2.5">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8F1FF] text-xs font-bold text-[#0755D8]">
                        {farmaceutico.nombres.charAt(0)}
                        {farmaceutico.apellidos.charAt(0)}
                      </div>

                      <div className="min-w-0">

                        <p className="whitespace-nowrap text-xs font-bold text-[#14285B]">
                          {nombreCompleto}
                        </p>

                        <p
                          title={farmaceutico.correo}
                          className={`mt-0.5 truncate text-[11px] text-[#64748B] ${
                            vistaCompleta
                              ? "max-w-[240px]"
                              : "max-w-[150px]"
                          }`}
                        >
                          {farmaceutico.correo}
                        </p>

                      </div>

                    </div>

                  </td>

                  {/* DOCUMENTO Y TELÉFONO */}

                  {vistaCompleta && (
                    <>
                      <td className="whitespace-nowrap px-3 py-3 text-xs font-medium text-[#526582]">
                        {farmaceutico.numeroDocumento}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-xs font-medium text-[#526582]">
                        {farmaceutico.telefono || "No registrado"}
                      </td>
                    </>
                  )}

                  {/* SEDE ASIGNADA */}

                  <td className="whitespace-nowrap px-3 py-3 text-xs font-medium text-[#526582]">
                    {obtenerSede(farmaceutico.sedeId)}
                  </td>

                  {/* ESTADO */}

                  <td className="px-3 py-3">

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        activo
                          ? "bg-[#E7F8F0] text-[#047857]"
                          : "bg-[#F1F5F9] text-[#475569]"
                      }`}
                    >

                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          activo
                            ? "bg-[#059669]"
                            : "bg-[#94A3B8]"
                        }`}
                      />

                      {activo ? "Activo" : "Inactivo"}

                    </span>

                  </td>

                  {/* ACCIONES */}

                  <td className="px-3 py-3">

                    <div className="flex items-center justify-center gap-2">

                      {/* EDITAR */}

                      <button
                        type="button"
                        onClick={() => onEditar(farmaceutico)}
                        title="Editar farmacéutico"
                        aria-label={`Editar a ${nombreCompleto}`}
                        className="
                          flex h-8 w-8 cursor-pointer
                          items-center justify-center
                          rounded-lg bg-[#E8F1FF]
                          text-[#0755D8]
                          transition-colors
                          hover:bg-[#D6E6FF]
                          focus-visible:outline-2
                          focus-visible:outline-offset-2
                          focus-visible:outline-[#0755D8]
                        "
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>

                      {/* ACTIVAR O DESACTIVAR */}

                      <button
                        type="button"
                        onClick={() =>
                          onCambiarEstado(farmaceutico)
                        }
                        title={
                          activo
                            ? "Desactivar cuenta"
                            : "Activar cuenta"
                        }
                        aria-label={`${
                          activo ? "Desactivar" : "Activar"
                        } cuenta de ${nombreCompleto}`}
                        className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
                          activo
                            ? "bg-[#FEECEC] text-[#DC2626] hover:bg-[#FCDADA]"
                            : "bg-[#E7F8F0] text-[#047857] hover:bg-[#D1FAE5]"
                        }`}
                      >

                        {activo ? (
                          <UserX size={16} aria-hidden="true" />
                        ) : (
                          <UserCheck size={16} aria-hidden="true" />
                        )}

                      </button>

                    </div>

                  </td>

                </tr>
              );
            })}

            {/* SIN RESULTADOS */}

            {farmaceuticosVisibles.length === 0 && (
              <tr>
                <td
                  colSpan={vistaCompleta ? 6 : 4}
                  className="px-4 py-12 text-center"
                >

                  <UsersRound
                    size={36}
                    aria-hidden="true"
                    className="mx-auto text-[#94A3B8]"
                  />

                  <p className="mt-3 text-sm font-semibold text-[#14285B]">
                    No se encontraron farmacéuticos
                  </p>

                  <p className="mt-1 text-xs text-[#64748B]">
                    {hayFiltros
                      ? "Prueba modificando los filtros de búsqueda."
                      : "Todavía no hay farmacéuticos registrados."}
                  </p>

                  {hayFiltros && (
                    <button
                      type="button"
                      onClick={limpiarFiltros}
                      className="mt-3 cursor-pointer text-xs font-semibold text-[#0755D8] hover:underline"
                    >
                      Limpiar búsqueda y filtros
                    </button>
                  )}

                </td>
              </tr>
            )}

          </tbody>

        </table>

      </div>

      {/* PAGINACIÓN */}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E3EBF5] pt-4">

        <p className="text-xs text-[#64748B]">

          Mostrando{" "}

          {farmaceuticosFiltrados.length === 0
            ? 0
            : inicio + 1}

          {" - "}

          {Math.min(
            inicio + registrosPorPagina,
            farmaceuticosFiltrados.length
          )}

          {" de "}

          {farmaceuticosFiltrados.length} registros

        </p>

        <div className="flex items-center gap-2">

          <button
            type="button"
            aria-label="Página anterior"
            disabled={paginaActual === 1}
            onClick={() => setPagina(paginaActual - 1)}
            className="
              flex h-8 w-8 cursor-pointer
              items-center justify-center
              rounded-lg border border-[#E3EBF5]
              text-[#526582] hover:bg-[#E8F1FF]
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            <ChevronLeft size={17} aria-hidden="true" />
          </button>

          <span className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-[#0755D8] px-2 text-xs font-semibold text-white">
            {paginaActual}
          </span>

          <button
            type="button"
            aria-label="Página siguiente"
            disabled={paginaActual >= totalPaginas}
            onClick={() => setPagina(paginaActual + 1)}
            className="
              flex h-8 w-8 cursor-pointer
              items-center justify-center
              rounded-lg border border-[#E3EBF5]
              text-[#526582] hover:bg-[#E8F1FF]
              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            <ChevronRight size={17} aria-hidden="true" />
          </button>

        </div>

      </div>

    </section>
  );
}