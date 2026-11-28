import type { ReservaEntrega } from "../types";

export function normalizarEstadoEntrega(estado?: string): string {
  return String(estado ?? "").trim().toUpperCase();
}

export function esReservaEntregada(reserva?: ReservaEntrega | null): boolean {
  if (!reserva) return false;
  const estado = normalizarEstadoEntrega(reserva.estado);
  return estado === "ENTREGADA" || estado === "COMPLETADA";
}

export function esReservaCanceladaOVencida(
  reserva?: ReservaEntrega | null,
): boolean {
  if (!reserva) return false;
  const estado = normalizarEstadoEntrega(reserva.estado);
  return (
    estado === "CANCELADA" ||
    estado === "CANCELADA_USUARIO" ||
    estado === "RECHAZADA_FARMACIA" ||
    estado === "VENCIDA" ||
    estado === "EXPIRADA"
  );
}

// Mecanismo a prueba de fallos: permite entregar tanto reservas ya alistadas
// (LISTA_PARA_RETIRO) como reservas en PENDIENTE/ACTIVA si se dispensan directo en ventanilla.
export function esReservaPendienteEntrega(
  reserva?: ReservaEntrega | null,
): boolean {
  if (!reserva) return false;
  if (esReservaEntregada(reserva) || esReservaCanceladaOVencida(reserva)) {
    return false;
  }
  const estado = normalizarEstadoEntrega(reserva.estado);
  return (
    estado === "LISTA_PARA_RETIRO" ||
    estado === "PENDIENTE" ||
    estado === "ACTIVA"
  );
}

export function formatearFechaEntrega(iso?: string): string {
  if (!iso) return "No registrada";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "No registrada";
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(fecha);
}