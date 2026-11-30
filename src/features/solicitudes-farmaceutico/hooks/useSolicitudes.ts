"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { apiClient } from "@/lib/api";
import type { EstadoReserva } from "@/features/reservas/types";
import type {
  FiltrosSolicitudes,
  IndicadoresSla,
  IndicadoresSolicitudes,
  SolicitudFarmaceutico,
} from "../types";
import {
  calcularMinutosTranscurridos,
  calcularNivelSla,
  formatearTiempoEspera,
  normalizarEstadoSolicitud,
} from "../utils/solicitudes.utils";

const FILTROS_INICIALES: FiltrosSolicitudes = {
  busqueda: "",
  estado: "TODAS",
  sla: "TODOS",
  fechaDesde: "",
  fechaHasta: "",
};

function extraerMensajeError(err: unknown, fallback: string): string {
  const data = (
    err as { response?: { data?: { message?: string | string[] } } }
  )?.response?.data;

  if (Array.isArray(data?.message)) {
    return data.message.join(", ");
  }
  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message;
  }
  if (err instanceof Error && err.message.trim()) {
    return err.message;
  }
  return fallback;
}

interface ReservaApiSede {
  id: number;
  codigoReserva: string;
  numeroOrdenMedica?: string | null;
  estado: EstadoReserva | string;
  createdAt: string;
  fechaRecogida?: string;
  fechaLimite?: string;
  entregadoAt?: string | null;
  sede?: {
    id: number;
    nombre: string;
    ciudad?: string;
    direccion?: string;
  };
  medicamento?: {
    id: number;
    nombreGenerico?: string;
    nombre?: string;
    concentracion?: string | null;
    presentacion?: string;
  };
  cantidad?: number;
  user?: {
    id: number;
    nombreCompleto: string;
    numeroDocumento?: string | null;
  };
  dependiente?: {
    id: number;
    nombres: string;
    apellidos: string;
    numeroDocumento?: string | null;
  } | null;
}

interface OperacionSedeResponse {
  sedeId: number;
  totalPorAlistar: number;
  semaforo: {
    Verde: number;
    Amarillo: number;
    Rojo: number;
  };
  pendientesAlistamiento: ReservaApiSede[];
  listasParaRetiro: ReservaApiSede[];
}

function mapearReservaApi(item: ReservaApiSede): SolicitudFarmaceutico {
  const esDependiente = Boolean(item.dependiente);
  const nombreBeneficiario = esDependiente
    ? `${item.dependiente?.nombres ?? ""} ${item.dependiente?.apellidos ?? ""}`.trim() ||
      item.user?.nombreCompleto ||
      "Beneficiario"
    : item.user?.nombreCompleto || "Paciente";

  const documentoBeneficiario = esDependiente
    ? item.dependiente?.numeroDocumento ?? ""
    : item.user?.numeroDocumento ?? "";

  return {
    id: item.id,
    codigo: item.codigoReserva,
    numeroOrdenMedica: item.numeroOrdenMedica ?? "",
    medicamento: {
      id: item.medicamento?.id ?? 0,
      nombre:
        item.medicamento?.nombreGenerico ??
        item.medicamento?.nombre ??
        "Medicamento",
      concentracion: item.medicamento?.concentracion ?? "",
      presentacion: item.medicamento?.presentacion ?? "",
      cantidad: item.cantidad ?? 1,
    },
    sede: {
      id: item.sede?.id ?? 0,
      nombre: item.sede?.nombre ?? "Sede asignada",
      ciudad: item.sede?.ciudad ?? "",
      direccion: item.sede?.direccion ?? "",
    },
    beneficiario: {
      id: esDependiente
        ? (item.dependiente?.id ?? 0)
        : (item.user?.id ?? 0),
      nombreCompleto: nombreBeneficiario,
      numeroDocumento: documentoBeneficiario,
      tipo: esDependiente ? "DEPENDIENTE" : "TITULAR",
    },
    estado: item.estado as EstadoReserva,
    fechaCreacion: item.createdAt,
    fechaRetiro: item.fechaRecogida ?? item.createdAt,
    fechaVencimiento: item.fechaLimite ?? item.createdAt,
    fechaEntrega: item.entregadoAt ?? undefined,
  } as SolicitudFarmaceutico;
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obtenerFechaLocal(fecha: string): string {
  const valor = new Date(fecha);
  if (Number.isNaN(valor.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(valor);
}

export function useSolicitudes(codigoInicial = "") {
  const [solicitudes, setSolicitudes] = useState<SolicitudFarmaceutico[]>([]);
  const [semaforoBackend, setSemaforoBackend] = useState<{
    Verde: number;
    Amarillo: number;
    Rojo: number;
  } | null>(null);
  const [totalPorAlistarBackend, setTotalPorAlistarBackend] = useState<
    number | null
  >(null);

  const [ahora, setAhora] = useState<number>(() => Date.now());
  const [filtros, setFiltros] = useState<FiltrosSolicitudes>({
    ...FILTROS_INICIALES,
    busqueda: codigoInicial,
  });
  const [solicitudSeleccionadaId, setSolicitudSeleccionadaId] = useState<
    number | null
  >(null);
  const [cargando, setCargando] = useState(true);
  const [procesandoAccion, setProcesandoAccion] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargarSolicitudes = useCallback(async () => {
    setCargando(true);
    setError(null);

    try {
      const { data } = await apiClient.get<OperacionSedeResponse>(
        "/reservations/farmacia/sede",
      );

      const combinadas = [
        ...(data.pendientesAlistamiento ?? []),
        ...(data.listasParaRetiro ?? []),
      ].map(mapearReservaApi);

      setSolicitudes(combinadas);
      setSemaforoBackend(data.semaforo ?? null);
      setTotalPorAlistarBackend(
        typeof data.totalPorAlistar === "number" ? data.totalPorAlistar : null,
      );
      setAhora(Date.now());
    } catch (err: unknown) {
      setError(
        extraerMensajeError(
          err,
          "No fue posible cargar las solicitudes de la sede.",
        ),
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarSolicitudes();
  }, [cargarSolicitudes]);

  useEffect(() => {
    const intervalo = window.setInterval(() => {
      setAhora(Date.now());
    }, 60_000);

    return () => window.clearInterval(intervalo);
  }, []);

  const actualizarFiltro = useCallback(
    <K extends keyof FiltrosSolicitudes>(
      campo: K,
      valor: FiltrosSolicitudes[K],
    ) => {
      setFiltros((anteriores) => ({
        ...anteriores,
        [campo]: valor,
      }));
    },
    [],
  );

  const restablecerFiltros = useCallback(() => {
    setFiltros({ ...FILTROS_INICIALES });
  }, []);

  const indicadores: IndicadoresSolicitudes = useMemo(() => {
    let pendientes = 0;
    let entregadas = 0;
    let completadas = 0;
    let canceladas = 0;
    let vencidas = 0;

    for (const solicitud of solicitudes) {
      const estado = normalizarEstadoSolicitud(solicitud.estado);
      const estadoRaw = String(solicitud.estado).toUpperCase();

      if (estado === "ACTIVA") pendientes += 1;
      else if (estado === "COMPLETADA") {
        completadas += 1;
        if (estadoRaw === "ENTREGADA" || estadoRaw === "COMPLETADA") {
          entregadas += 1;
        }
      } else if (estado === "CANCELADA") canceladas += 1;
      else if (estado === "VENCIDA") vencidas += 1;
    }

    return {
      total: solicitudes.length,
      pendientes: totalPorAlistarBackend ?? pendientes,
      entregadas,
      completadas,
      canceladas,
      vencidas,
    };
  }, [solicitudes, totalPorAlistarBackend]);

  const indicadoresSla: IndicadoresSla = useMemo(() => {
    if (semaforoBackend) {
      return {
        verde: semaforoBackend.Verde,
        amarillo: semaforoBackend.Amarillo,
        rojo: semaforoBackend.Rojo,
      };
    }

    let verde = 0;
    let amarillo = 0;
    let rojo = 0;

    for (const solicitud of solicitudes) {
      const estado = normalizarEstadoSolicitud(solicitud.estado);
      const minutos = calcularMinutosTranscurridos(
        solicitud.fechaCreacion,
        ahora,
      );
      const nivel = calcularNivelSla(minutos, estado);
      if (nivel === "VERDE") verde += 1;
      else if (nivel === "AMARILLO") amarillo += 1;
      else if (nivel === "ROJO") rojo += 1;
    }

    return { verde, amarillo, rojo };
  }, [solicitudes, ahora, semaforoBackend]);

  const solicitudesFiltradas = useMemo(() => {
    const busqueda = normalizarTexto(filtros.busqueda);

    return solicitudes
      .filter((solicitud) => {
        const estado = normalizarEstadoSolicitud(solicitud.estado);
        const estadoRaw = String(solicitud.estado ?? "")
          .trim()
          .toUpperCase();
        const minutos = calcularMinutosTranscurridos(
          solicitud.fechaCreacion,
          ahora,
        );
        const nivelSla = calcularNivelSla(minutos, estado);

        const textoBusqueda = normalizarTexto(
          [
            solicitud.codigo,
            solicitud.beneficiario.nombreCompleto,
            solicitud.medicamento.nombre,
            solicitud.medicamento.concentracion,
            solicitud.numeroOrdenMedica ?? "",
          ].join(" "),
        );

        const coincideBusqueda = !busqueda || textoBusqueda.includes(busqueda);
        const coincideEstado =
          filtros.estado === "TODAS" ||
          (filtros.estado === "LISTA_PARA_RETIRO"
            ? estadoRaw === "LISTA_PARA_RETIRO"
            : estado === filtros.estado && estadoRaw !== "LISTA_PARA_RETIRO");
        const coincideSla = filtros.sla === "TODOS" || nivelSla === filtros.sla;

        const fecha = obtenerFechaLocal(solicitud.fechaCreacion);
        const coincideFechaDesde =
          !filtros.fechaDesde || (fecha !== "" && fecha >= filtros.fechaDesde);
        const coincideFechaHasta =
          !filtros.fechaHasta || (fecha !== "" && fecha <= filtros.fechaHasta);

        return (
          coincideBusqueda &&
          coincideEstado &&
          coincideSla &&
          coincideFechaDesde &&
          coincideFechaHasta
        );
      })
      .sort((a, b) => {
        const pendienteA = normalizarEstadoSolicitud(a.estado) === "ACTIVA";
        const pendienteB = normalizarEstadoSolicitud(b.estado) === "ACTIVA";

        if (pendienteA !== pendienteB) {
          return pendienteA ? -1 : 1;
        }

        if (pendienteA && pendienteB) {
          return (
            new Date(a.fechaCreacion).getTime() -
            new Date(b.fechaCreacion).getTime()
          );
        }

        return (
          new Date(b.fechaCreacion).getTime() -
          new Date(a.fechaCreacion).getTime()
        );
      });
  }, [solicitudes, filtros, ahora]);

  const filas = useMemo(
    () =>
      solicitudesFiltradas.map((solicitud) => {
        const estado = normalizarEstadoSolicitud(solicitud.estado);
        const esPendiente = estado === "ACTIVA";
        const minutos = calcularMinutosTranscurridos(
          solicitud.fechaCreacion,
          ahora,
        );

        return {
          solicitud,
          estado,
          nivelSla: calcularNivelSla(minutos, estado),
          tiempoEspera: esPendiente ? formatearTiempoEspera(minutos) : "—",
        };
      }),
    [solicitudesFiltradas, ahora],
  );

  const solicitudSeleccionada = useMemo(
    () =>
      solicitudes.find(
        (solicitud) => solicitud.id === solicitudSeleccionadaId,
      ) ?? null,
    [solicitudes, solicitudSeleccionadaId],
  );

  const seleccionarSolicitud = useCallback((id: number) => {
    setSolicitudSeleccionadaId(id);
  }, []);

  const cerrarDetalle = useCallback(() => {
    setSolicitudSeleccionadaId(null);
  }, []);

  const alistarSolicitud = useCallback(
    async (codigoReserva: string, metodo: "POS" | "MANUAL") => {
      setProcesandoAccion(true);
      try {
        await apiClient.patch(
          `/reservations/alistar/${encodeURIComponent(codigoReserva)}`,
          { metodo },
        );
        await cargarSolicitudes();
      } finally {
        setProcesandoAccion(false);
      }
    },
    [cargarSolicitudes],
  );

  const rechazarSolicitud = useCallback(
    async (codigoReserva: string, motivo: string) => {
      setProcesandoAccion(true);
      try {
        await apiClient.patch(
          `/reservations/rechazar/${encodeURIComponent(codigoReserva)}`,
          { motivo },
        );
        await cargarSolicitudes();
      } finally {
        setProcesandoAccion(false);
      }
    },
    [cargarSolicitudes],
  );

  const hayFiltrosActivos =
    filtros.busqueda.trim() !== "" ||
    filtros.estado !== "TODAS" ||
    filtros.sla !== "TODOS" ||
    filtros.fechaDesde !== "" ||
    filtros.fechaHasta !== "";

  return {
    solicitudes,
    solicitudesFiltradas,
    filas,
    indicadores,
    indicadoresSla,
    filtros,
    cargando,
    procesandoAccion,
    error,
    hayFiltrosActivos,
    solicitudSeleccionada,
    actualizarFiltro,
    restablecerFiltros,
    seleccionarSolicitud,
    cerrarDetalle,
    recargarSolicitudes: cargarSolicitudes,
    alistarSolicitud,
    rechazarSolicitud,
  };
}