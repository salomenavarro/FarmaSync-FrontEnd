"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { apiClient } from "@/lib/api";

import type {
  Notificacion,
  FiltrosNotificaciones,
  VistaNotificaciones,
  IndicadoresNotificaciones,
} from "../types";

import {
  FILTROS_NOTIFICACIONES_INICIALES,
  VISTA_NOTIFICACIONES_INICIAL,
  TIPOS_NOTIFICACION,
} from "../schemas/notificacion.constants";

import { obtenerGrupoFecha } from "../utils";

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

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

export function useNotificaciones(
  notificacionesIniciales: Notificacion[] = [],
  fechaInicial: number = Date.now(),
) {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>(
    notificacionesIniciales,
  );
  const [ahora, setAhora] = useState<number>(fechaInicial);
  const [cargando, setCargando] = useState<boolean>(
    notificacionesIniciales.length === 0,
  );
  const [error, setError] = useState<string | null>(null);

  const [vista, setVista] = useState<VistaNotificaciones>(
    VISTA_NOTIFICACIONES_INICIAL,
  );

  const [filtros, setFiltros] = useState<FiltrosNotificaciones>(
    FILTROS_NOTIFICACIONES_INICIALES,
  );

  const cargarNotificaciones = useCallback(async () => {
    setCargando(true);
    setError(null);

    try {
      const { data } = await apiClient.get<Notificacion[]>("/notifications");
      setNotificaciones(Array.isArray(data) ? data : []);
      setAhora(Date.now());
    } catch (err: unknown) {
      setError(
        extraerMensajeError(
          err,
          "No fue posible cargar tus notificaciones en este momento.",
        ),
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarNotificaciones();
  }, [cargarNotificaciones]);

  const indicadores = useMemo<IndicadoresNotificaciones>(() => {
    return {
      total: notificaciones.length,
      sinLeer: notificaciones.filter((n) => !n.leida).length,
      leidas: notificaciones.filter((n) => n.leida).length,
      incidencias: notificaciones.filter((n) => n.categoria === "INCIDENCIA")
        .length,
    };
  }, [notificaciones]);

  const notificacionesFiltradas = useMemo(() => {
    const busqueda = normalizarTexto(filtros.busqueda);

    return notificaciones
      .filter((notificacion) => {
        const coincideVista =
          vista === "TODAS" ||
          (vista === "SIN_LEER" && !notificacion.leida) ||
          (vista === "INCIDENCIAS" && notificacion.categoria === "INCIDENCIA");

        const coincideTipo =
          filtros.tipo === "TODOS" || notificacion.tipo === filtros.tipo;

        const contenido = normalizarTexto(
          [
            notificacion.titulo,
            notificacion.mensaje,
            notificacion.codigoReserva,
            notificacion.medicamentoNombre,
            notificacion.medicamentoCodigo,
            notificacion.sedeNombre,
            TIPOS_NOTIFICACION[notificacion.tipo],
          ]
            .filter(Boolean)
            .join(" "),
        );

        const coincideBusqueda = !busqueda || contenido.includes(busqueda);

        return coincideVista && coincideTipo && coincideBusqueda;
      })
      .sort(
        (a, b) =>
          new Date(b.fechaCreacion).getTime() -
          new Date(a.fechaCreacion).getTime(),
      );
  }, [notificaciones, vista, filtros]);

  const notificacionesAgrupadas = useMemo(() => {
    const grupos: Record<string, Notificacion[]> = {};

    notificacionesFiltradas.forEach((notificacion) => {
      const grupo = obtenerGrupoFecha(notificacion.fechaCreacion, ahora);

      if (!grupos[grupo]) {
        grupos[grupo] = [];
      }

      grupos[grupo].push(notificacion);
    });

    return Object.entries(grupos).map(([fecha, items]) => ({
      fecha,
      notificaciones: items,
    }));
  }, [notificacionesFiltradas, ahora]);

  async function marcarComoLeida(id: string) {
    const objetivo = notificaciones.find((n) => n.id === id);
    if (!objetivo || objetivo.leida) return;

    const fechaLectura = new Date().toISOString();
    setNotificaciones((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, leida: true, fechaLectura } : n,
      ),
    );

    try {
      await apiClient.patch(`/notifications/${encodeURIComponent(id)}/leida`);
    } catch {
      await cargarNotificaciones();
    }
  }

  async function marcarComoNoLeida(id: string) {
    const objetivo = notificaciones.find((n) => n.id === id);
    if (!objetivo || !objetivo.leida) return;

    setNotificaciones((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, leida: false, fechaLectura: undefined } : n,
      ),
    );

    try {
      await apiClient.patch(
        `/notifications/${encodeURIComponent(id)}/no-leida`,
      );
    } catch {
      await cargarNotificaciones();
    }
  }

  async function marcarTodasComoLeidas() {
    if (indicadores.sinLeer === 0) return;

    const fechaLectura = new Date().toISOString();
    setNotificaciones((prev) =>
      prev.map((n) => (n.leida ? n : { ...n, leida: true, fechaLectura })),
    );

    try {
      await apiClient.patch("/notifications/leer-todas");
    } catch {
      await cargarNotificaciones();
    }
  }

  function limpiarFiltros() {
    setFiltros({ ...FILTROS_NOTIFICACIONES_INICIALES });
  }

  const hayFiltros =
    filtros.busqueda.trim() !== "" || filtros.tipo !== "TODOS";

  return {
    notificaciones,
    notificacionesFiltradas,
    notificacionesAgrupadas,
    indicadores,
    ahora,
    cargando,
    error,
    recargarNotificaciones: cargarNotificaciones,

    vista,
    setVista,

    filtros,
    setFiltros,
    hayFiltros,
    limpiarFiltros,

    marcarComoLeida,
    marcarComoNoLeida,
    marcarTodasComoLeidas,
  };
}