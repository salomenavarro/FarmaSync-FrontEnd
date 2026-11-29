import {
  UsersRound,
  UserCheck,
  UserX,
} from "lucide-react";

import type { Farmaceutico } from "../types";

// =========================================================
// TIPOS
// =========================================================

type FarmaceuticosStatsProps = {
  farmaceuticos: Farmaceutico[];
};

// =========================================================
// INDICADORES DE FARMACÉUTICOS
// =========================================================

export default function FarmaceuticosStats({
  farmaceuticos,
}: FarmaceuticosStatsProps) {

  // =======================================================
  // CÁLCULO DE INDICADORES
  // =======================================================

  const total = farmaceuticos.length;

  const activos = farmaceuticos.filter(
    (farmaceutico) => farmaceutico.estado === "ACTIVO"
  ).length;

  const inactivos = farmaceuticos.filter(
    (farmaceutico) => farmaceutico.estado === "INACTIVO"
  ).length;

  // =======================================================
  // CONFIGURACIÓN DE TARJETAS
  // =======================================================

  const indicadores = [
    {
      titulo: "Total de farmacéuticos",
      valor: total,
      descripcion: "Empleados registrados",
      icono: UsersRound,
      fondo: "bg-[#E8F1FF]",
      color: "text-[#0755D8]",
    },
    {
      titulo: "Farmacéuticos activos",
      valor: activos,
      descripcion: "Cuentas habilitadas",
      icono: UserCheck,
      fondo: "bg-[#E7F8F0]",
      color: "text-[#059669]",
    },
    {
      titulo: "Farmacéuticos inactivos",
      valor: inactivos,
      descripcion: "Cuentas deshabilitadas",
      icono: UserX,
      fondo: "bg-[#FEECEC]",
      color: "text-[#DC2626]",
    },
  ];

  // =======================================================
  // RENDERIZADO DE INDICADORES
  // =======================================================

  return (
    <section
      aria-label="Indicadores de farmacéuticos"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      {indicadores.map((indicador) => {
        const Icono = indicador.icono;

        return (
          <article
            key={indicador.titulo}
            className="
              min-w-0 rounded-[20px]
              border border-[#E3EBF5]
              bg-white p-5
              shadow-[0_4px_16px_rgba(15,42,117,0.04)]
            "
          >
            <div className="flex items-start justify-between gap-3">

              {/* INFORMACIÓN DEL INDICADOR */}

              <div className="min-w-0">

                <h2 className="text-sm font-semibold text-[#526582]">
                  {indicador.titulo}
                </h2>

                <p className="mt-2 text-[32px] font-extrabold leading-none tracking-tight text-[#14285B]">
                  {indicador.valor}
                </p>

                <p className="mt-2 text-xs text-[#64748B]">
                  {indicador.descripcion}
                </p>

              </div>

              {/* ICONO */}

              <div
                className={`
                  flex h-12 w-12 shrink-0
                  items-center justify-center
                  rounded-2xl
                  ${indicador.fondo}
                  ${indicador.color}
                `}
              >
                <Icono
                  size={24}
                  strokeWidth={1.8}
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