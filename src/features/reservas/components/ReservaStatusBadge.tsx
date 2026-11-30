import {
  CalendarClock,
  CircleCheck,
  CircleX,
  Clock,
  PackageCheck,
} from "lucide-react";

import type { EstadoReserva } from "../types";

type ReservaStatusBadgeProps = {
  estado: EstadoReserva | string;
};

type EstadoUi =
  | "ACTIVA"
  | "LISTA_PARA_RETIRO"
  | "COMPLETADA"
  | "CANCELADA"
  | "VENCIDA";

const configuracionEstados: Record<
  EstadoUi,
  {
    etiqueta: string;
    icono: typeof CalendarClock;
    estilos: string;
  }
> = {
  ACTIVA: {
    etiqueta: "Activa",
    icono: CalendarClock,
    estilos:
      "border-[#CDEDDD] bg-[#E6F7EF] text-[#047857]",
  },

  LISTA_PARA_RETIRO: {
    etiqueta: "Lista para retiro",
    icono: PackageCheck,
    estilos:
      "border-[#BAE6FD] bg-[#E0F2FE] text-[#0369A1]",
  },

  COMPLETADA: {
    etiqueta: "Completada",
    icono: CircleCheck,
    estilos:
      "border-[#D6E5FF] bg-[#E8F1FF] text-[#0755D8]",
  },

  CANCELADA: {
    etiqueta: "Cancelada",
    icono: CircleX,
    estilos:
      "border-[#FADADA] bg-[#FEECEC] text-[#B91C1C]",
  },

  VENCIDA: {
    etiqueta: "Vencida",
    icono: Clock,
    estilos:
      "border-[#FCE7B5] bg-[#FFF4DE] text-[#B45309]",
  },
};

function resolverEstadoUi(estado: EstadoReserva | string): EstadoUi {
  const normalizado = String(estado ?? "").trim().toUpperCase();

  switch (normalizado) {
    case "LISTA_PARA_RETIRO":
      return "LISTA_PARA_RETIRO";
    case "ENTREGADA":
    case "COMPLETADA":
      return "COMPLETADA";
    case "CANCELADA_USUARIO":
    case "CANCELADA":
    case "RECHAZADA_FARMACIA":
      return "CANCELADA";
    case "EXPIRADA":
    case "VENCIDA":
      return "VENCIDA";
    case "PENDIENTE":
    case "ACTIVA":
    default:
      return "ACTIVA";
  }
}

export default function ReservaStatusBadge({
  estado,
}: ReservaStatusBadgeProps) {
  const estadoUi = resolverEstadoUi(estado);
  const configuracion =
    configuracionEstados[estadoUi] ?? configuracionEstados.ACTIVA;

  const Icono = configuracion.icono;

  return (
    <span
      className={`inline-flex w-fit shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold ${configuracion.estilos}`}
    >
      <Icono
        size={14}
        strokeWidth={2}
        aria-hidden="true"
      />

      {configuracion.etiqueta}
    </span>
  );
}