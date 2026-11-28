import { apiClient } from "@/lib/api";
import type { EstadoReserva, Reserva } from "@/features/reservas/types";
import type { NivelSla } from "../types";

export interface SemaforoSedeApi {
  Verde: number;
  Amarillo: number;
  Rojo: number;
}

export interface OperacionSedeResultado {
  sedeId: number;
  totalPorAlistar: number;
  semaforo: SemaforoSedeApi;
  pendientesAlistamiento: Reserva[];
  listasParaRetiro: Reserva[];
}

export interface ReservaFarmaciaEnriquecida extends Reserva {
  sla?: NivelSla;
  tiempoTranscurrido?: string;
  metodoAlistamiento?: string | null;
  motivoRechazo?: string | null;
}

interface ReservaFarmaciaApiItem {
  id: number;
  codigoReserva: string;
  codigoQr?: string;
  numeroOrdenMedica?: string;
  estado: string;
  createdAt: string;
  updatedAt?: string;
  fechaRecogida: string;
  fechaLimite: string;
  entregadoAt?: string | null;
  metodoAlistamiento?: string | null;
  motivoRechazo?: string | null;
  sla?: "Verde" | "Amarillo" | "Rojo";
  tiempoTranscurrido?: string;
  user?: {
    id: number;
    nombreCompleto: string;
    numeroDocumento?: string;
  } | null;
  dependiente?: {
    id: number;
    nombres: string;
    apellidos: string;
    numeroDocumento?: string;
  } | null;
  medicamento: {
    id: number;
    codigo?: string;
    nombreGenerico: string;
    concentracion?: string | null;
    presentacion: string;
    cantidad?: number;
  };
  sede: {
    id: number;
    nombre: string;
    direccion?: string;
    ciudad?: string;
  };
}

interface OperacionSedeApiResponse {
  sedeId: number;
  totalPorAlistar: number;
  semaforo: SemaforoSedeApi;
  pendientesAlistamiento: ReservaFarmaciaApiItem[];
  listasParaRetiro: ReservaFarmaciaApiItem[];
}

export interface IngresoLoteEanResponse {
  id: number;
  sedeId: number;
  medicamentoId: number;
  cantidad: number;
  estadoInventario?: "ROJO" | "AMARILLO" | "VERDE";
  alertasNotificadas?: number;
  medicamento: {
    id: number;
    codigo: string;
    nombreGenerico: string;
    codigoEan?: string | null;
  };
}

// Mantiene la compatibilidad con los estados que ya usan las vistas y tablas
// del módulo farmacéutico (ACTIVA = pendiente por alistar, COMPLETADA = entregada).
function normalizarEstadoFarmacia(estadoRaw: string): EstadoReserva {
  switch (estadoRaw) {
    case "PENDIENTE":
      return "ACTIVA";
    case "LISTA_PARA_RETIRO":
      return "LISTA_PARA_RETIRO" as EstadoReserva;
    case "ENTREGADA":
      return "COMPLETADA";
    case "CANCELADA_USUARIO":
    case "RECHAZADA_FARMACIA":
      return "CANCELADA";
    case "EXPIRADA":
      return "VENCIDA";
    case "ACTIVA":
    case "COMPLETADA":
    case "CANCELADA":
    case "VENCIDA":
      return estadoRaw;
    default:
      return "ACTIVA";
  }
}

function normalizarNivelSla(sla?: "Verde" | "Amarillo" | "Rojo"): NivelSla | undefined {
  if (sla === "Verde") return "VERDE";
  if (sla === "Amarillo") return "AMARILLO";
  if (sla === "Rojo") return "ROJO";
  return undefined;
}

// Convierte el objeto de Prisma/NestJS al modelo Reserva usado en el frontend.
export function mapearReservaFarmacia(
  raw: ReservaFarmaciaApiItem,
): ReservaFarmaciaEnriquecida {
  const esDependiente = Boolean(raw.dependiente);
  const nombreDependiente = [raw.dependiente?.nombres, raw.dependiente?.apellidos]
    .filter(Boolean)
    .join(" ")
    .trim();

  const nombreBeneficiario = esDependiente
    ? nombreDependiente || "Beneficiario dependiente"
    : raw.user?.nombreCompleto?.trim() || "Paciente titular";

  const estadoNormalizado = normalizarEstadoFarmacia(raw.estado);

  return {
    id: raw.id,
    codigo: raw.codigoReserva,
    codigoQr: raw.codigoQr,
    numeroOrdenMedica: raw.numeroOrdenMedica,
    estado: estadoNormalizado,
    sla: normalizarNivelSla(raw.sla),
    tiempoTranscurrido: raw.tiempoTranscurrido,
    metodoAlistamiento: raw.metodoAlistamiento,
    motivoRechazo: raw.motivoRechazo,
    medicamento: {
      id: raw.medicamento.id,
      codigo: raw.medicamento.codigo,
      nombre: raw.medicamento.nombreGenerico,
      concentracion: raw.medicamento.concentracion ?? "",
      presentacion: raw.medicamento.presentacion,
      cantidad: raw.medicamento.cantidad ?? 1,
    },
    sede: {
      id: raw.sede.id,
      nombre: raw.sede.nombre,
      direccion: raw.sede.direccion ?? "",
      ciudad: raw.sede.ciudad ?? "Medellín",
    },
    beneficiario: {
      id: esDependiente ? raw.dependiente?.id ?? 0 : raw.user?.id ?? 0,
      nombreCompleto: nombreBeneficiario,
      numeroDocumento: esDependiente
        ? raw.dependiente?.numeroDocumento
        : raw.user?.numeroDocumento,
      tipo: esDependiente ? "DEPENDIENTE" : "TITULAR",
    },
    fechaCreacion: raw.createdAt,
    fechaRetiro: raw.fechaRecogida,
    fechaVencimiento: raw.fechaLimite,
    fechaEntrega: raw.entregadoAt ?? undefined,
    fechaCancelacion:
      estadoNormalizado === "CANCELADA" ? raw.updatedAt : undefined,
  };
}

export const farmaciaService = {
  // Consulta la cola de la sede y el semáforo SLA en tiempo real.
  async obtenerOperacionSede(sedeId?: number): Promise<OperacionSedeResultado> {
    const params = sedeId ? { sedeId } : undefined;
    const response = await apiClient.get<OperacionSedeApiResponse>(
      "/reservations/farmacia/sede",
      { params },
    );

    const data = response.data;
    return {
      sedeId: data.sedeId,
      totalPorAlistar: data.totalPorAlistar ?? 0,
      semaforo: data.semaforo ?? { Verde: 0, Amarillo: 0, Rojo: 0 },
      pendientesAlistamiento: Array.isArray(data.pendientesAlistamiento)
        ? data.pendientesAlistamiento.map(mapearReservaFarmacia)
        : [],
      listasParaRetiro: Array.isArray(data.listasParaRetiro)
        ? data.listasParaRetiro.map(mapearReservaFarmacia)
        : [],
    };
  },

  // Busca una reserva por código o QR en ventanilla.
  async buscarPorCodigo(codigo: string): Promise<ReservaFarmaciaEnriquecida> {
    const limpio = encodeURIComponent(codigo.trim().toUpperCase());
    const response = await apiClient.get<ReservaFarmaciaApiItem>(
      `/reservations/farmacia/codigo/${limpio}`,
    );
    return mapearReservaFarmacia(response.data);
  },

  // Marca una reserva como LISTA_PARA_RETIRO indicando método POS o MANUAL.
  async alistarReserva(
    codigoReserva: string,
    metodo: "POS" | "MANUAL" = "POS",
  ): Promise<ReservaFarmaciaEnriquecida> {
    const limpio = encodeURIComponent(codigoReserva.trim().toUpperCase());
    const response = await apiClient.patch<ReservaFarmaciaApiItem>(
      `/reservations/alistar/${limpio}`,
      { metodo },
    );
    return mapearReservaFarmacia(response.data);
  },

  // Confirma la entrega física de la reserva en ventanilla (ENTREGADA).
  async confirmarEntrega(
    codigoReserva: string,
  ): Promise<ReservaFarmaciaEnriquecida> {
    const limpio = encodeURIComponent(codigoReserva.trim().toUpperCase());
    const response = await apiClient.patch<ReservaFarmaciaApiItem>(
      `/reservations/entregar/${limpio}`,
    );
    return mapearReservaFarmacia(response.data);
  },

  // Rechaza la reserva con motivo y devuelve el stock al inventario de la sede.
  async rechazarReserva(
    codigoReserva: string,
    motivo: string,
  ): Promise<ReservaFarmaciaEnriquecida> {
    const limpio = encodeURIComponent(codigoReserva.trim().toUpperCase());
    const response = await apiClient.patch<ReservaFarmaciaApiItem>(
      `/reservations/rechazar/${limpio}`,
      { motivo: motivo.trim() },
    );
    return mapearReservaFarmacia(response.data);
  },

  // Ingresa un lote sumando unidades por código EAN-13 o código de medicamento.
  async ingresarLoteEan(
    codigo: string,
    cantidad: number,
    sedeId?: number,
  ): Promise<IngresoLoteEanResponse> {
    const response = await apiClient.post<IngresoLoteEanResponse>(
      "/medicines/lotes/ean",
      {
        codigo: codigo.trim(),
        cantidad,
        ...(sedeId !== undefined ? { sedeId } : {}),
      },
    );
    return response.data;
  },
};
