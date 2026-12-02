"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { apiClient } from "@/lib/api";
import type { EstadoReserva } from "@/features/reservas/types";
import type {
  EstadoBusquedaEntrega,
  FiltrosHistorialEntregas,
  ReservaEntrega,
  VerificacionesEntrega,
} from "../types";
import {
  esReservaCanceladaOVencida,
  esReservaEntregada,
  esReservaPendienteEntrega,
  normalizarEstadoEntrega,
} from "../utils/entregas.utils";

const VERIFICACIONES_INICIALES: VerificacionesEntrega = {
  pacienteVerificado: false,
  ordenMedicaVerificada: false,
  medicamentoVerificado: false,
  cantidadVerificada: false,
};

const FILTROS_INICIALES: FiltrosHistorialEntregas = {
  busqueda: "",
  fechaDesde: "",
  fechaHasta: "",
};

function extraerMensajeError(err: unknown, fallback: string): string {
  const status = (err as { response?: { status?: number } })?.response?.status;
  if (status === 404) {
    return "No se encontró ninguna reserva con ese código.";
  }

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

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obtenerFechaLocalBogota(fechaIso?: string): string {
  if (!fechaIso) return "";
  const valor = new Date(fechaIso);
  if (Number.isNaN(valor.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(valor);
}

function construirMensajeEstado(reserva: ReservaEntrega): string {
  if (esReservaEntregada(reserva)) {
    return "Esta reserva ya fue entregada y registrada en el historial de la sede.";
  }
  if (esReservaCanceladaOVencida(reserva)) {
    const estado = normalizarEstadoEntrega(reserva.estado);
    if (estado === "RECHAZADA_FARMACIA") {
      return "Esta reserva fue rechazada por farmacia y no puede entregarse.";
    }
    if (estado === "VENCIDA" || estado === "EXPIRADA") {
      return "Esta reserva se encuentra vencida y no puede entregarse.";
    }
    return "Esta reserva fue cancelada y no puede entregarse.";
  }
  if (esReservaPendienteEntrega(reserva)) {
    const estado = normalizarEstadoEntrega(reserva.estado);
    if (estado === "LISTA_PARA_RETIRO") {
      return "Reserva lista para retiro. Completa las 4 verificaciones para confirmar la entrega en ventanilla.";
    }
    return "Reserva pendiente. Completa las 4 verificaciones para confirmar la entrega directa en ventanilla.";
  }
  return "Revisa el estado actual de la reserva antes de operar.";
}

interface ReservaApiEntrega {
  id: number;
  codigoReserva: string;
  numeroOrdenMedica?: string | null;
  estado: EstadoReserva | string;
  createdAt: string;
  fechaRecogida?: string;
  fechaLimite?: string;
  entregadoAt?: string | null;
  cantidad?: number;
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

interface OperacionSedeEntregasResponse {
  pendientesAlistamiento?: ReservaApiEntrega[];
  listasParaRetiro?: ReservaApiEntrega[];
}

interface ValidarQrApiResponse {
  mensaje?: string;
  codigoReserva: string;
  qrUsadoAt?: string | null;
  medicamento?: {
    id: number;
    codigo?: string;
    nombreGenerico?: string;
    concentracion?: string | null;
    presentacion?: string;
  };
  sede?: {
    id: number;
    nombre: string;
    ciudad?: string;
    direccion?: string;
  };
  paciente?: {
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

function mapearReservaEntregaApi(item: ReservaApiEntrega): ReservaEntrega {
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
  } as ReservaEntrega;
}

export function useEntregas(codigoInicial = "") {
  const [reservas, setReservas] = useState<ReservaEntrega[]>([]);
  const [cargando, setCargando] = useState(true);
  const [confirmandoEntrega, setConfirmandoEntrega] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [mensajeConfirmacion, setMensajeConfirmacion] = useState<string | null>(
    null,
  );
  const [ahora, setAhora] = useState<Date | null>(null);

  const [reservaSeleccionada, setReservaSeleccionada] =
    useState<ReservaEntrega | null>(null);
  const [estadoBusqueda, setEstadoBusqueda] =
    useState<EstadoBusquedaEntrega>("INICIAL");
  const [codigoBuscado, setCodigoBuscado] = useState("");
  const [verificaciones, setVerificaciones] =
    useState<VerificacionesEntrega>(VERIFICACIONES_INICIALES);
  const [filtrosHistorial, setFiltrosHistorial] =
    useState<FiltrosHistorialEntregas>(FILTROS_INICIALES);

  const cargarColaYEntregas = useCallback(async () => {
    try {
      const { data } = await apiClient.get<OperacionSedeEntregasResponse>(
        "/reservations/farmacia/sede",
      );
      const combinadas = [
        ...(data.pendientesAlistamiento ?? []),
        ...(data.listasParaRetiro ?? []),
      ].map(mapearReservaEntregaApi);

      setReservas((prev) => {
        const entregadasPrevias = prev.filter((r) => esReservaEntregada(r));
        const mapa = new Map<number, ReservaEntrega>();
        for (const r of entregadasPrevias) mapa.set(r.id, r);
        for (const r of combinadas) mapa.set(r.id, r);
        return Array.from(mapa.values());
      });
    } catch {
      // Si falla la cola inicial, la búsqueda directa por código sigue operativa
    }
  }, []);

  const buscarReserva = useCallback(async (codigo: string) => {
    const codigoLimpio = codigo.trim().toUpperCase();
    setCodigoBuscado(codigoLimpio);
    setVerificaciones(VERIFICACIONES_INICIALES);
    setErrorAccion(null);
    setMensajeConfirmacion(null);

    if (!codigoLimpio) {
      setReservaSeleccionada(null);
      setEstadoBusqueda("INICIAL");
      return;
    }

    setEstadoBusqueda("BUSCANDO");

    try {
      const { data } = await apiClient.get<ReservaApiEntrega>(
        `/reservations/farmacia/codigo/${encodeURIComponent(codigoLimpio)}`,
      );
      const mapeada = mapearReservaEntregaApi(data);
      setReservaSeleccionada(mapeada);
      setEstadoBusqueda("ENCONTRADA");
      setReservas((prev) => {
        const existe = prev.some((item) => item.id === mapeada.id);
        return existe
          ? prev.map((item) => (item.id === mapeada.id ? mapeada : item))
          : [mapeada, ...prev];
      });
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response
        ?.status;
      setReservaSeleccionada(null);
      if (status === 404) {
        setEstadoBusqueda("NO_ENCONTRADA");
      } else {
        setEstadoBusqueda("ERROR");
        setErrorAccion(
          extraerMensajeError(err, "No fue posible buscar la reserva."),
        );
      }
    }
  }, []);

  const validarYConsumirQr = useCallback(async (qrData: string) => {
    const limpio = qrData.trim();
    if (!limpio) {
      setErrorAccion("Escanea o pega el código QR de la reserva.");
      return;
    }

    setConfirmandoEntrega(true);
    setErrorAccion(null);
    setMensajeConfirmacion(null);
    setEstadoBusqueda("BUSCANDO");

    try {
      const { data } = await apiClient.post<ValidarQrApiResponse>(
        "/reservations/farmacia/validar-qr",
        { qrData: limpio },
      );

      const esDependiente = Boolean(data.dependiente);
      const beneficiarioNombre = esDependiente
        ? `${data.dependiente?.nombres ?? ""} ${data.dependiente?.apellidos ?? ""}`.trim() ||
          data.paciente?.nombreCompleto ||
          "Beneficiario"
        : data.paciente?.nombreCompleto || "Paciente";

      const fechaEntregaIso = data.qrUsadoAt ?? new Date().toISOString();

      const reservaEntregada: ReservaEntrega = {
        id: Date.now(),
        codigo: data.codigoReserva,
        qrUsadoAt: fechaEntregaIso,
        medicamento: {
          id: data.medicamento?.id ?? 0,
          codigo: data.medicamento?.codigo,
          nombre: data.medicamento?.nombreGenerico ?? "Medicamento",
          concentracion: data.medicamento?.concentracion ?? "",
          presentacion: data.medicamento?.presentacion ?? "",
          cantidad: 1,
        },
        sede: {
          id: data.sede?.id ?? 0,
          nombre: data.sede?.nombre ?? "Sede asignada",
          ciudad: data.sede?.ciudad ?? "",
          direccion: data.sede?.direccion ?? "",
        },
        beneficiario: {
          id: esDependiente
            ? (data.dependiente?.id ?? 0)
            : (data.paciente?.id ?? 0),
          nombreCompleto: beneficiarioNombre,
          numeroDocumento: esDependiente
            ? (data.dependiente?.numeroDocumento ?? undefined)
            : (data.paciente?.numeroDocumento ?? undefined),
          tipo: esDependiente ? "DEPENDIENTE" : "TITULAR",
        },
        estado: "ENTREGADA",
        fechaCreacion: fechaEntregaIso,
        fechaRetiro: fechaEntregaIso,
        fechaVencimiento: fechaEntregaIso,
        fechaEntrega: fechaEntregaIso,
      };

      setCodigoBuscado(data.codigoReserva);
      setReservaSeleccionada(reservaEntregada);
      setEstadoBusqueda("ENCONTRADA");
      setVerificaciones(VERIFICACIONES_INICIALES);
      setMensajeConfirmacion(
        data.mensaje ??
          `Entrega validada para ${data.codigoReserva}. Código QR invalidado de forma permanente.`,
      );
      setReservas((prev) => {
        const sinDuplicado = prev.filter(
          (item) =>
            item.codigo.trim().toUpperCase() !==
            data.codigoReserva.trim().toUpperCase(),
        );
        return [reservaEntregada, ...sinDuplicado];
      });
    } catch (err: unknown) {
      setReservaSeleccionada(null);
      setEstadoBusqueda("ERROR");
      setErrorAccion(
        extraerMensajeError(
          err,
          "No fue posible validar el código QR de la reserva.",
        ),
      );
    } finally {
      setConfirmandoEntrega(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;

    async function inicializar() {
      setCargando(true);
      setAhora(new Date());
      await cargarColaYEntregas();

      const codigo = codigoInicial.trim();
      if (codigo && activo) {
        await buscarReserva(codigo);
      } else if (activo) {
        setCodigoBuscado("");
        setReservaSeleccionada(null);
        setEstadoBusqueda("INICIAL");
      }

      if (activo) {
        setCargando(false);
      }
    }

    void inicializar();

    const intervalo = window.setInterval(() => {
      setAhora(new Date());
    }, 60_000);

    return () => {
      activo = false;
      window.clearInterval(intervalo);
    };
  }, [codigoInicial, cargarColaYEntregas, buscarReserva]);

  const limpiarBusqueda = useCallback(() => {
    setReservaSeleccionada(null);
    setEstadoBusqueda("INICIAL");
    setCodigoBuscado("");
    setVerificaciones(VERIFICACIONES_INICIALES);
    setErrorAccion(null);
    setMensajeConfirmacion(null);
  }, []);

  const actualizarVerificacion = useCallback(
    (campo: keyof VerificacionesEntrega, valor: boolean) => {
      if (
        !reservaSeleccionada ||
        !esReservaPendienteEntrega(reservaSeleccionada)
      ) {
        return;
      }

      setVerificaciones((anteriores) => ({
        ...anteriores,
        [campo]: valor,
      }));
    },
    [reservaSeleccionada],
  );

  const confirmarEntrega = useCallback(async () => {
    if (!reservaSeleccionada) return;
    const codigo = reservaSeleccionada.codigo.trim().toUpperCase();

    setConfirmandoEntrega(true);
    setErrorAccion(null);
    setMensajeConfirmacion(null);

    try {
      const { data } = await apiClient.patch<ReservaApiEntrega>(
        `/reservations/entregar/${encodeURIComponent(codigo)}`,
      );
      const actualizada = mapearReservaEntregaApi(data);

      setReservaSeleccionada(actualizada);
      setEstadoBusqueda("ENCONTRADA");
      setVerificaciones(VERIFICACIONES_INICIALES);
      setMensajeConfirmacion(
        `Entrega confirmada para la reserva ${actualizada.codigo}. Auditoría registrada en el sistema.`,
      );
      setReservas((prev) => {
        const existe = prev.some((item) => item.id === actualizada.id);
        return existe
          ? prev.map((item) =>
              item.id === actualizada.id ? actualizada : item,
            )
          : [actualizada, ...prev];
      });
    } catch (err: unknown) {
      setErrorAccion(
        extraerMensajeError(err, "No fue posible confirmar la entrega."),
      );
    } finally {
      setConfirmandoEntrega(false);
    }
  }, [reservaSeleccionada]);

  const verificacionesCompletas = useMemo(
    () =>
      verificaciones.pacienteVerificado &&
      verificaciones.ordenMedicaVerificada &&
      verificaciones.medicamentoVerificado &&
      verificaciones.cantidadVerificada,
    [verificaciones],
  );

  const permiteVerificacion = useMemo(
    () =>
      reservaSeleccionada !== null &&
      esReservaPendienteEntrega(reservaSeleccionada),
    [reservaSeleccionada],
  );

  const cantidadVerificaciones = useMemo(
    () => Object.values(verificaciones).filter(Boolean).length,
    [verificaciones],
  );

  const mensajeEstado = useMemo(() => {
    if (mensajeConfirmacion) return mensajeConfirmacion;
    if (!reservaSeleccionada) return "";
    return construirMensajeEstado(reservaSeleccionada);
  }, [mensajeConfirmacion, reservaSeleccionada]);

  const indicadores = useMemo(() => {
    const fechaHoy = ahora ? obtenerFechaLocalBogota(ahora.toISOString()) : "";
    let entregasHoy = 0;
    let entregasTotales = 0;
    let reservasPendientes = 0;

    for (const reserva of reservas) {
      if (esReservaEntregada(reserva)) {
        entregasTotales += 1;
        const fechaEntrega = obtenerFechaLocalBogota(
          reserva.fechaEntrega ?? reserva.fechaRetiro,
        );
        if (fechaHoy && fechaEntrega === fechaHoy) {
          entregasHoy += 1;
        }
      } else if (esReservaPendienteEntrega(reserva)) {
        reservasPendientes += 1;
      }
    }

    return {
      entregasHoy,
      entregasTotales,
      reservasPendientes,
    };
  }, [reservas, ahora]);

  const historial = useMemo(() => {
    const busqueda = normalizarTexto(filtrosHistorial.busqueda);

    return reservas
      .filter((reserva) => {
        if (!esReservaEntregada(reserva)) return false;

        if (busqueda) {
          const texto = normalizarTexto(
            [
              reserva.codigo,
              reserva.beneficiario.nombreCompleto,
              reserva.beneficiario.numeroDocumento ?? "",
              reserva.medicamento.nombre,
              reserva.numeroOrdenMedica ?? "",
            ].join(" "),
          );
          if (!texto.includes(busqueda)) return false;
        }

        const fechaRef = obtenerFechaLocalBogota(
          reserva.fechaEntrega ?? reserva.fechaCreacion,
        );
        if (
          filtrosHistorial.fechaDesde &&
          (!fechaRef || fechaRef < filtrosHistorial.fechaDesde)
        ) {
          return false;
        }
        if (
          filtrosHistorial.fechaHasta &&
          (!fechaRef || fechaRef > filtrosHistorial.fechaHasta)
        ) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const fechaA = new Date(a.fechaEntrega ?? a.fechaCreacion).getTime();
        const fechaB = new Date(b.fechaEntrega ?? b.fechaCreacion).getTime();
        return fechaB - fechaA;
      });
  }, [reservas, filtrosHistorial]);

  const actualizarFiltroHistorial = useCallback(
    <K extends keyof FiltrosHistorialEntregas>(
      campo: K,
      valor: FiltrosHistorialEntregas[K],
    ) => {
      setFiltrosHistorial((anteriores) => ({
        ...anteriores,
        [campo]: valor,
      }));
    },
    [],
  );

  const restablecerFiltrosHistorial = useCallback(() => {
    setFiltrosHistorial(FILTROS_INICIALES);
  }, []);

  const hayFiltrosActivos = useMemo(
    () =>
      filtrosHistorial.busqueda.trim() !== "" ||
      filtrosHistorial.fechaDesde !== "" ||
      filtrosHistorial.fechaHasta !== "",
    [filtrosHistorial],
  );

  const buscarLocalPorCodigo = useCallback(
    (codigo: string) => {
      const objetivo = codigo.trim().toUpperCase();
      return (
        reservas.find((r) => r.codigo.trim().toUpperCase() === objetivo) ?? null
      );
    },
    [reservas],
  );

  return {
    cargando,
    confirmandoEntrega,
    errorAccion,
    reservaSeleccionada,
    estadoBusqueda,
    codigoBuscado,
    mensajeEstado,

    verificaciones,
    verificacionesCompletas,
    permiteVerificacion,
    cantidadVerificaciones,

    indicadores,
    historial,
    filtrosHistorial,
    hayFiltrosActivos,

    buscarReserva,
    validarYConsumirQr,
    buscarLocalPorCodigo,
    limpiarBusqueda,
    actualizarVerificacion,
    confirmarEntrega,
    actualizarFiltroHistorial,
    restablecerFiltrosHistorial,
  };
}