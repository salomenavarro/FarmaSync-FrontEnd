import {
  TriangleAlert,
  PackageX,
  PackageMinus,
  Building2,
} from "lucide-react";

import type { AlertaStock } from "../types";

// =========================================================
// PROPIEDADES DEL COMPONENTE
// =========================================================

interface AlertasStatsProps {
  alertas: AlertaStock[];
}

// =========================================================
// INDICADORES DE ALERTAS DE STOCK
// =========================================================

export default function AlertasStats({
  alertas,
}: AlertasStatsProps) {

  const totalAlertas = alertas.length;

  const alertasCriticas = alertas.filter(
    (alerta) => alerta.nivel === "CRITICO"
  ).length;

  const alertasBajas = alertas.filter(
    (alerta) => alerta.nivel === "BAJO"
  ).length;

  const sedesAfectadas = new Set(
    alertas.map((alerta) => alerta.sedeId)
  ).size;

  const indicadores = [
    {
      titulo: "Total de alertas",
      valor: totalAlertas,
      descripcion: "Alertas de inventario",
      icono: TriangleAlert,
      fondo: "bg-[#EFF6FF]",
      color: "text-[#0755D8]",
      borde: "border-[#D6E6FF]",
    },
    {
      titulo: "Alertas críticas",
      valor: alertasCriticas,
      descripcion: "Requieren atención",
      icono: PackageX,
      fondo: "bg-[#FFF5F5]",
      color: "text-[#DC2626]",
      borde: "border-[#FECACA]",
    },
    {
      titulo: "Stock bajo",
      valor: alertasBajas,
      descripcion: "Disponibilidad reducida",
      icono: PackageMinus,
      fondo: "bg-[#FFFBEB]",
      color: "text-[#B45309]",
      borde: "border-[#FDE68A]",
    },
    {
      titulo: "Sedes afectadas",
      valor: sedesAfectadas,
      descripcion: "Sedes con alertas",
      icono: Building2,
      fondo: "bg-[#F5F3FF]",
      color: "text-[#7C3AED]",
      borde: "border-[#DDD6FE]",
    },
  ];

  return (
    <section
      aria-label="Indicadores de alertas de stock"
      className="
        grid grid-cols-1 gap-4
        sm:grid-cols-2 xl:grid-cols-4
      "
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

            <div className="flex items-start justify-between gap-3">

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