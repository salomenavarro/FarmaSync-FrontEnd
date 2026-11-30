import {
  Building2,
  CircleCheck,
  CircleX,
} from "lucide-react";

import type { SedeFarmacia } from "../types";

// =========================================================
// PROPIEDADES DEL COMPONENTE
// =========================================================

interface SedesStatsProps {
  sedes: SedeFarmacia[];
}

// =========================================================
// INDICADORES DE SEDES DE FARMACIA
// =========================================================

export default function SedesStats({
  sedes,
}: SedesStatsProps) {

  const totalSedes = sedes.length;

  const sedesActivas = sedes.filter(
    (sede) => sede.activa
  ).length;

  const sedesInactivas = sedes.filter(
    (sede) => !sede.activa
  ).length;

  const indicadores = [
    {
      titulo: "Sedes registradas",
      valor: totalSedes,
      descripcion: "Total de sedes registradas",
      icono: Building2,
      fondo: "bg-[#EFF6FF]",
      color: "text-[#0755D8]",
      borde: "border-[#D6E6FF]",
    },
    {
      titulo: "Sedes activas",
      valor: sedesActivas,
      descripcion: "Sedes en funcionamiento",
      icono: CircleCheck,
      fondo: "bg-[#F0FDF4]",
      color: "text-[#059669]",
      borde: "border-[#BBF7D0]",
    },
    {
      titulo: "Sedes inactivas",
      valor: sedesInactivas,
      descripcion: "Sedes fuera de servicio",
      icono: CircleX,
      fondo: "bg-[#FFF5F5]",
      color: "text-[#DC2626]",
      borde: "border-[#FECACA]",
    },
  ];

  return (
    <section
      aria-label="Indicadores de sedes de farmacia"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      {indicadores.map((indicador) => {

        const Icono = indicador.icono;

        return (
          <article
            key={indicador.titulo}
            className="
              rounded-[20px]
              border border-[#E3EBF5]
              bg-white p-5
              shadow-sm
              transition-shadow
              hover:shadow-md
            "
          >
            <div className="flex items-start justify-between gap-4">

              <div className="min-w-0">

                <h2 className="text-sm font-semibold text-[#64748B]">
                  {indicador.titulo}
                </h2>

                <p className="mt-2 text-3xl font-bold text-[#14285B]">
                  {indicador.valor}
                </p>

                <p className="mt-1 text-xs text-[#64748B]">
                  {indicador.descripcion}
                </p>

              </div>

              <div
                className={`
                  flex h-12 w-12 shrink-0
                  items-center justify-center
                  rounded-2xl border
                  ${indicador.fondo}
                  ${indicador.color}
                  ${indicador.borde}
                `}
              >
                <Icono
                  size={24}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </div>

            </div>
          </article>
        );
      })}
    </section>
  );
}