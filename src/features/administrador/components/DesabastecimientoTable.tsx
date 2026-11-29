import {
  Building2,
  PackageSearch,
  PackageX,
  PackageMinus,
  TriangleAlert,
  Info,
} from "lucide-react";

import type {
  DesabastecimientoPorSede,
} from "../types";

// =========================================================
// TIPOS
// =========================================================

interface DesabastecimientoTableProps {
  desabastecimiento?: DesabastecimientoPorSede[];
}

// =========================================================
// TABLA DE DESABASTECIMIENTO POR SEDE
// =========================================================

export default function DesabastecimientoTable({
  desabastecimiento,
}: DesabastecimientoTableProps) {

  const registros = desabastecimiento ?? [];

  const formatoNumero = new Intl.NumberFormat("es-CO");

  // =======================================================
  // CALCULAR INDICADORES
  // =======================================================

  const totales = registros.reduce(
    (acumulado, sede) => ({
      agotados:
        acumulado.agotados + sede.medicamentosAgotados,

      stockBajo:
        acumulado.stockBajo + sede.medicamentosStockBajo,

      alertas:
        acumulado.alertas + sede.totalEnAlerta,
    }),
    {
      agotados: 0,
      stockBajo: 0,
      alertas: 0,
    }
  );

  // =======================================================
  // ORDENAR SEDES POR NIVEL DE DESABASTECIMIENTO
  // =======================================================

  const sedesOrdenadas = [...registros].sort(
    (a, b) =>
      b.medicamentosAgotados - a.medicamentosAgotados ||
      b.totalEnAlerta - a.totalEnAlerta ||
      a.sedeNombre.localeCompare(b.sedeNombre, "es")
  );

  // =======================================================
  // CONFIGURACIÓN DE INDICADORES
  // =======================================================

  const indicadores = [
    {
      titulo: "Medicamentos agotados",
      valor: totales.agotados,
      icono: PackageX,
      fondo: "bg-[#FFF1F2]",
      borde: "border-[#FECACA]",
      color: "text-[#DC2626]",
    },
    {
      titulo: "Medicamentos con stock bajo",
      valor: totales.stockBajo,
      icono: PackageMinus,
      fondo: "bg-[#FFF7E6]",
      borde: "border-[#FDE6B8]",
      color: "text-[#D97706]",
    },
    {
      titulo: "Total en alerta",
      valor: totales.alertas,
      icono: TriangleAlert,
      fondo: "bg-[#E8F1FF]",
      borde: "border-[#D5E5FC]",
      color: "text-[#0755D8]",
    },
  ];

  return (
    <section
      aria-label="Desabastecimiento por sede"
      className="
        min-w-0 rounded-[20px]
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
          <PackageSearch
            size={23}
            aria-hidden="true"
          />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#14285B]">
            Desabastecimiento por sede
          </h2>

          <p className="mt-1 text-sm text-[#64748B]">
            Estado actual de disponibilidad de medicamentos.
          </p>
        </div>

      </div>

      {/* INDICADORES */}

      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">

        {indicadores.map((indicador) => {

          const Icon = indicador.icono;

          return (
            <article
              key={indicador.titulo}
              className={`
                min-w-0 rounded-2xl border p-4
                ${indicador.fondo}
                ${indicador.borde}
              `}
            >

              <div className="flex items-start justify-between gap-2">

                <h3
                  className="
                    text-sm font-semibold
                    leading-snug text-[#526582]
                  "
                >
                  {indicador.titulo}
                </h3>

                <Icon
                  size={21}
                  className={`shrink-0 ${indicador.color}`}
                  aria-hidden="true"
                />

              </div>

              <p
                className={`
                  mt-3 text-[28px]
                  font-extrabold leading-none
                  ${indicador.color}
                `}
              >
                {desabastecimiento === undefined
                  ? "—"
                  : formatoNumero.format(indicador.valor)}
              </p>

            </article>
          );
        })}

      </div>

      {/* TABLA */}

      <div
        className="
          overflow-x-auto rounded-xl
          border border-[#E3EBF5]
        "
      >

        <table className="w-full min-w-[650px] text-left text-sm">

          <thead className="bg-[#F5F9FF]">

            <tr className="border-b border-[#E3EBF5]">

              <th
                scope="col"
                className="px-4 py-3 font-semibold text-[#526582]"
              >
                Sede de farmacia
              </th>

              <th
                scope="col"
                className="px-4 py-3 text-center font-semibold text-[#526582]"
              >
                Agotados
              </th>

              <th
                scope="col"
                className="px-4 py-3 text-center font-semibold text-[#526582]"
              >
                Stock bajo
              </th>

              <th
                scope="col"
                className="px-4 py-3 text-center font-semibold text-[#526582]"
              >
                Total en alerta
              </th>

            </tr>

          </thead>

          <tbody className="divide-y divide-[#E3EBF5]">

            {sedesOrdenadas.length > 0 ? (

              sedesOrdenadas.map((sede) => (

                <tr
                  key={sede.sedeId}
                  className="transition hover:bg-[#F8FAFD]"
                >

                  {/* SEDE */}

                  <td className="px-4 py-4">

                    <div className="flex items-center gap-3">

                      <div
                        className="
                          flex h-10 w-10 shrink-0
                          items-center justify-center
                          rounded-xl bg-[#E8F1FF]
                          text-[#0755D8]
                        "
                      >
                        <Building2
                          size={19}
                          aria-hidden="true"
                        />
                      </div>

                      <div className="min-w-0">

                        <p className="font-semibold text-[#14285B]">
                          {sede.sedeNombre}
                        </p>

                        <p className="mt-1 text-xs text-[#64748B]">
                          {sede.ciudad}
                        </p>

                      </div>

                    </div>

                  </td>

                  {/* MEDICAMENTOS AGOTADOS */}

                  <td className="px-4 py-4 text-center">

                    <span
                      className={`
                        inline-flex min-w-10
                        items-center justify-center
                        rounded-lg px-3 py-1.5
                        font-semibold
                        ${
                          sede.medicamentosAgotados > 0
                            ? "bg-red-50 text-red-600"
                            : "bg-[#F5F9FF] text-[#64748B]"
                        }
                      `}
                    >
                      {formatoNumero.format(
                        sede.medicamentosAgotados
                      )}
                    </span>

                  </td>

                  {/* MEDICAMENTOS CON STOCK BAJO */}

                  <td className="px-4 py-4 text-center">

                    <span
                      className={`
                        inline-flex min-w-10
                        items-center justify-center
                        rounded-lg px-3 py-1.5
                        font-semibold
                        ${
                          sede.medicamentosStockBajo > 0
                            ? "bg-amber-50 text-amber-700"
                            : "bg-[#F5F9FF] text-[#64748B]"
                        }
                      `}
                    >
                      {formatoNumero.format(
                        sede.medicamentosStockBajo
                      )}
                    </span>

                  </td>

                  {/* TOTAL EN ALERTA */}

                  <td
                    className="
                      px-4 py-4 text-center
                      font-bold text-[#14285B]
                    "
                  >
                    {formatoNumero.format(sede.totalEnAlerta)}
                  </td>

                </tr>

              ))

            ) : (

              <tr>
                <td colSpan={4} className="px-4 py-10">

                  <div className="flex flex-col items-center text-center">

                    <div
                      className="
                        mb-3 flex h-14 w-14
                        items-center justify-center
                        rounded-2xl bg-[#E8F1FF]
                        text-[#0755D8]
                      "
                    >
                      <PackageSearch
                        size={27}
                        aria-hidden="true"
                      />
                    </div>

                    <p className="font-semibold text-[#14285B]">
                      {desabastecimiento === undefined
                        ? "Información no disponible"
                        : "No hay sedes para mostrar"}
                    </p>

                    <p className="mt-1 text-sm text-[#64748B]">
                      {desabastecimiento === undefined
                        ? "El servidor no proporcionó el detalle de desabastecimiento."
                        : "No se encontraron registros para los filtros aplicados."}
                    </p>

                  </div>

                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

      {/* LEYENDA */}

      <div
        className="
          mt-4 flex flex-wrap
          items-center gap-x-5 gap-y-2
        "
      >

        <div className="flex items-center gap-2">

          <span
            className="h-2.5 w-2.5 rounded-full bg-[#DC2626]"
            aria-hidden="true"
          />

          <span className="text-xs text-[#64748B]">
            Agotado: 0 unidades
          </span>

        </div>

        <div className="flex items-center gap-2">

          <span
            className="h-2.5 w-2.5 rounded-full bg-[#D97706]"
            aria-hidden="true"
          />

          <span className="text-xs text-[#64748B]">
            Stock bajo: 1 a 15 unidades
          </span>

        </div>

      </div>

      {/* INFORMACIÓN ADICIONAL */}

      <div
        className="
          mt-4 flex items-start gap-2
          border-t border-[#E3EBF5] pt-4
        "
      >

        <Info
          size={16}
          className="mt-0.5 shrink-0 text-[#64748B]"
          aria-hidden="true"
        />

        <p className="text-xs leading-relaxed text-[#64748B]">
          Los indicadores corresponden al inventario actual
          de las sedes activas y no dependen del rango de
          fechas seleccionado. Los totales representan
          registros de medicamentos por sede.
        </p>

      </div>

    </section>
  );
}