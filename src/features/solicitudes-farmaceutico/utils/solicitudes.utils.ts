import type { EstadoReserva } from "@/features/reservas/types";
import type {
  FiltrosSolicitudes,
  NivelSla,
  SolicitudFarmaceutico,
} from "../types";

export type EstadoNormalizadoSolicitud =
  | "ACTIVA"
  | "COMPLETADA"
  | "CANCELADA"
  | "VENCIDA";

export interface SolicitudConSla extends SolicitudFarmaceutico {
  estadoNormalizado: EstadoNormalizadoSolicitud;
  minutosEspera: number;
  nivelSla: NivelSla;
  textoEspera: string;
  sla?: NivelSla;
  tiempoTranscurrido?: string;
}

export const UMBRAL_AMARILLO_MINUTOS = 15;
export const UMBRAL_ROJO_MINUTOS = 30;

export function normalizarEstadoSolicitud(
  estado: EstadoReserva | string,
): EstadoNormalizadoSolicitud {
  switch (String(estado)) {
    case "ACTIVA":
    case "PENDIENTE":
    case "LISTA_PARA_RETIRO":
      return "ACTIVA";
    case "COMPLETADA":
    case "ENTREGADA":
      return "COMPLETADA";
    case "CANCELADA":
    case "CANCELADA_USUARIO":
    case "RECHAZADA_FARMACIA":
      return "CANCELADA";
    case "VENCIDA":
    case "EXPIRADA":
    default:
      return "VENCIDA";
  }
}

export function calcularMinutosTranscurridos(
  fechaCreacionIso: string,
  ahoraMs: number = Date.now(),
): number {
  const creacionMs = new Date(fechaCreacionIso).getTime();
  if (Number.isNaN(creacionMs)) return 0;
  return Math.max(0, Math.floor((ahoraMs - creacionMs) / 60_000));
}

export function calcularNivelSla(
  minutos: number,
  estadoNormalizado: EstadoNormalizadoSolicitud,
): NivelSla {
  if (estadoNormalizado !== "ACTIVA") {
    return "VERDE";
  }
  if (minutos >= UMBRAL_ROJO_MINUTOS) return "ROJO";
  if (minutos >= UMBRAL_AMARILLO_MINUTOS) return "AMARILLO";
  return "VERDE";
}

export function formatearTiempoEspera(minutos: number): string {
  if (minutos < 1) return "Hace instantes";
  if (minutos < 60) {
    return `${minutos} ${minutos === 1 ? "minuto" : "minutos"}`;
  }
  const horas = Math.floor(minutos / 60);
  const minsRestantes = minutos % 60;
  if (minsRestantes === 0) {
    return `${horas} ${horas === 1 ? "hora" : "horas"}`;
  }
  return `${horas}h ${minsRestantes}m`;
}

export function enriquecerSolicitudConSla(
  reserva: SolicitudFarmaceutico & {
    sla?: NivelSla;
    tiempoTranscurrido?: string;
  },
  ahoraMs: number = Date.now(),
): SolicitudConSla {
  const estadoNormalizado = normalizarEstadoSolicitud(reserva.estado);
  const minutosEspera = calcularMinutosTranscurridos(
    reserva.fechaCreacion,
    ahoraMs,
  );

  const nivelSla: NivelSla =
    estadoNormalizado === "ACTIVA" && reserva.sla
      ? reserva.sla
      : calcularNivelSla(minutosEspera, estadoNormalizado);

  const textoEspera =
    estadoNormalizado === "ACTIVA" && reserva.tiempoTranscurrido
      ? reserva.tiempoTranscurrido
      : formatearTiempoEspera(minutosEspera);

  return {
    ...reserva,
    estadoNormalizado,
    minutosEspera,
    nivelSla,
    textoEspera,
  };
}

export function filtrarSolicitudes(
  solicitudes: SolicitudConSla[],
  filtros: FiltrosSolicitudes,
): SolicitudConSla[] {
  const busqueda = filtros.busqueda.trim().toLowerCase();

  return solicitudes.filter((item) => {
    if (filtros.estado !== "TODAS" && item.estadoNormalizado !== filtros.estado) {
      return false;
    }

    if (filtros.sla !== "TODOS" && item.nivelSla !== filtros.sla) {
      return false;
    }

    if (filtros.fechaDesde) {
      const desdeMs = new Date(`${filtros.fechaDesde}T00:00:00`).getTime();
      const itemMs = new Date(item.fechaCreacion).getTime();
      if (!Number.isNaN(desdeMs) && !Number.isNaN(itemMs) && itemMs < desdeMs) {
        return false;
      }
    }

    if (filtros.fechaHasta) {
      const hastaMs = new Date(`${filtros.fechaHasta}T23:59:59.999`).getTime();
      const itemMs = new Date(item.fechaCreacion).getTime();
      if (!Number.isNaN(hastaMs) && !Number.isNaN(itemMs) && itemMs > hastaMs) {
        return false;
      }
    }

    if (busqueda) {
      const codigo = (item.codigo ?? "").toLowerCase();
      const paciente = (item.beneficiario?.nombreCompleto ?? "").toLowerCase();
      const documento = (item.beneficiario?.numeroDocumento ?? "").toLowerCase();
      const medicamento = (item.medicamento?.nombre ?? "").toLowerCase();
      const orden = (item.numeroOrdenMedica ?? "").toLowerCase();

      const coincide =
        codigo.includes(busqueda) ||
        paciente.includes(busqueda) ||
        documento.includes(busqueda) ||
        medicamento.includes(busqueda) ||
        orden.includes(busqueda);

      if (!coincide) return false;
    }

    return true;
  });
}