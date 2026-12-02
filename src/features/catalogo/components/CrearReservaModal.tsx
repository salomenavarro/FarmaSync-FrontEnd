"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  MapPin,
  Pill,
  Ticket,
  AlertTriangle,
  UserRound,
  X,
} from "lucide-react";

import { apiClient } from "@/lib/api";
import { useCrearReserva } from "@/features/reservas/hooks/useCrearReserva";
import type { Reserva } from "@/features/reservas/types";
import { getReservasErrorMessage } from "@/features/reservas/utils/get-reservas-error-message";
import type { Medicamento, SedeFarmacia } from "../types";
import {
  construirFechaRecogidaColombia,
  esDiaHabilColombia,
  formatearHora12Colombia,
  generarFranjasHorarias,
  obtenerFestivosColombia,
  obtenerHoyColombiaIso,
} from "../utils/colombia-agenda";

interface DependienteOpcion {
  id: number;
  nombres?: string;
  apellidos?: string;
  nombreCompleto?: string;
  parentesco?: string;
}

interface CrearReservaModalProps {
  isOpen: boolean;
  medicamento: Medicamento;
  sedeInicial: SedeFarmacia;
  sedes: SedeFarmacia[];
  onCerrar: () => void;
  onReservaCreada?: (reserva: Reserva) => void;
}

const MESES_ES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

function formatearFechaCortaEs(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(dt);
}

function primerDiaHabilDesde(isoBase: string): string {
  const [y, m, d] = isoBase.split("-").map(Number);
  const cur = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  for (let i = 0; i < 30; i++) {
    const iso = cur.toISOString().slice(0, 10);
    if (esDiaHabilColombia(iso).valido) return iso;
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return isoBase;
}

export default function CrearReservaModal({
  isOpen,
  medicamento,
  sedeInicial,
  sedes,
  onCerrar,
  onReservaCreada,
}: CrearReservaModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const sedesConStock = useMemo(() => {
    return sedes.filter((sede) => {
      const stock = medicamento.stockPorSede.find(
        (item) => item.sedeId === sede.id
      );
      return (stock?.cantidad ?? 0) > 0;
    });
  }, [sedes, medicamento.stockPorSede]);

  const sedePorDefectoId = useMemo(() => {
    const stockInicial = medicamento.stockPorSede.find(
      (item) => item.sedeId === sedeInicial.id
    );
    if ((stockInicial?.cantidad ?? 0) > 0) {
      return sedeInicial.id;
    }
    return sedesConStock[0]?.id ?? sedeInicial.id;
  }, [medicamento.stockPorSede, sedeInicial.id, sedesConStock]);

  const fechaMinima = useMemo(() => obtenerHoyColombiaIso(), []);
  const fechaInicialHabil = useMemo(
    () => primerDiaHabilDesde(fechaMinima),
    [fechaMinima]
  );

  const [sedeId, setSedeId] = useState<string>(sedePorDefectoId);
  const [beneficiarioSeleccionado, setBeneficiarioSeleccionado] =
    useState<string>("TITULAR");
  const [numeroOrdenMedica, setNumeroOrdenMedica] = useState<string>("");
  const [fechaRecogida, setFechaRecogida] = useState<string>(fechaInicialHabil);
  const [calendarioAbierto, setCalendarioAbierto] = useState<boolean>(false);

  const [initY, initM] = fechaInicialHabil.split("-").map(Number);
  const [mesVista, setMesVista] = useState<{ year: number; month: number }>({
    year: initY,
    month: (initM || 1) - 1,
  });

  const sedeActual = useMemo(
    () => sedes.find((s) => s.id === sedeId) ?? sedeInicial,
    [sedes, sedeId, sedeInicial]
  );

  const franjasHorarias = useMemo(
    () =>
      generarFranjasHorarias(
        sedeActual?.horaApertura,
        sedeActual?.horaCierre,
        30
      ),
    [sedeActual?.horaApertura, sedeActual?.horaCierre]
  );

  const [horaRecogida, setHoraRecogida] = useState<string>(
    franjasHorarias[0]?.value ?? "08:00"
  );
  const [slotsOcupadosPorClave, setSlotsOcupadosPorClave] = useState<
    Record<string, boolean>
  >({});
  const [errorForm, setErrorForm] = useState<string | null>(null);
  const [reservaConfirmada, setReservaConfirmada] = useState<Reserva | null>(
    null
  );

  const crearReservaMutation = useCrearReserva();

  const { data: estadoPerfil } = useQuery<{
    perfilCompletoParaReservar: boolean;
    tieneVerificacionPendiente: boolean;
    camposFaltantes: string[];
  }>({
    queryKey: ["users", "me", "requisitos-reserva"],
    queryFn: async () => {
      const res = await apiClient.get("/users/me");
      return res.data;
    },
    enabled: isOpen,
    retry: false,
  });

  const perfilBloqueado =
    estadoPerfil !== undefined &&
    (!estadoPerfil.perfilCompletoParaReservar ||
      estadoPerfil.tieneVerificacionPendiente);

  const { data: dependientes = [] } = useQuery<DependienteOpcion[]>({
    queryKey: ["grupo-familiar", "dependientes-reserva"],
    queryFn: async () => {
      try {
        const res = await apiClient.get<
          DependienteOpcion[] | { data?: DependienteOpcion[] }
        >("/users/grupo-familiar");
        if (Array.isArray(res.data)) return res.data;
        if (Array.isArray(res.data?.data)) return res.data.data;
        return [];
      } catch {
        return [];
      }
    },
    enabled: isOpen,
    retry: false,
  });

  useEffect(() => {
    const hoy = obtenerHoyColombiaIso();
    const habil = primerDiaHabilDesde(hoy);
    const [y, m] = habil.split("-").map(Number);

    setSedeId(sedePorDefectoId);
    setBeneficiarioSeleccionado("TITULAR");
    setNumeroOrdenMedica("");
    setFechaRecogida(habil);
    setCalendarioAbierto(false);
    setMesVista({ year: y, month: (m || 1) - 1 });
    setErrorForm(null);
    setReservaConfirmada(null);
  }, [sedePorDefectoId, medicamento.id, isOpen]);

  useEffect(() => {
    if (
      franjasHorarias.length > 0 &&
      !franjasHorarias.some((f) => f.value === horaRecogida)
    ) {
      setHoraRecogida(franjasHorarias[0].value);
    }
  }, [franjasHorarias, horaRecogida]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const stockSedeElegida =
    medicamento.stockPorSede.find((item) => item.sedeId === sedeId)
      ?.cantidad ?? 0;

  const diasCalendario = useMemo(() => {
    const { year, month } = mesVista;
    const festivosSet = obtenerFestivosColombia(year);
    const primerDiaSemana = new Date(Date.UTC(year, month, 1, 12)).getUTCDay();
    const offsetInicio = primerDiaSemana === 0 ? 6 : primerDiaSemana - 1; // Lunes = 0
    const totalDiasMes = new Date(Date.UTC(year, month + 1, 0, 12)).getUTCDate();

    const celdas: Array<{
      iso: string | null;
      dia: number | null;
      deshabilitado: boolean;
    }> = [];

    for (let i = 0; i < offsetInicio; i++) {
      celdas.push({ iso: null, dia: null, deshabilitado: true });
    }

    for (let dia = 1; dia <= totalDiasMes; dia++) {
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(
        dia
      ).padStart(2, "0")}`;
      const dow = new Date(Date.UTC(year, month, dia, 12)).getUTCDay();
      const esFinDeSemana = dow === 0 || dow === 6;
      const esFestivo = festivosSet.has(iso);
      const esPasado = iso < fechaMinima;

      celdas.push({
        iso,
        dia,
        deshabilitado: esFinDeSemana || esFestivo || esPasado,
      });
    }

    return celdas;
  }, [mesVista, fechaMinima]);

  function cambiarMes(delta: number) {
    setMesVista((prev) => {
      const dt = new Date(Date.UTC(prev.year, prev.month + delta, 1, 12));
      return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() };
    });
  }

  async function manejarSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorForm(null);

    const ordenLimpia = numeroOrdenMedica.trim();
    if (ordenLimpia.length < 4) {
      setErrorForm(
        "Ingresa un número de fórmula u orden médica EPS válido (mínimo 4 caracteres)."
      );
      return;
    }

    if (!sedeId) {
      setErrorForm("Selecciona una sede de retiro.");
      return;
    }

    if (stockSedeElegida <= 0) {
      setErrorForm(
        "El stock se agotó en esta sede. Elige otra sede con disponibilidad."
      );
      return;
    }

    const validacionDia = esDiaHabilColombia(fechaRecogida);
    if (!validacionDia.valido) {
      setErrorForm(
        validacionDia.motivo ??
          "Las reservas solo se permiten en días hábiles, de lunes a viernes."
      );
      return;
    }

    if (!horaRecogida) {
      setErrorForm("Selecciona una hora de recogida dentro del horario de la sede.");
      return;
    }

    const fechaRecogidaIso = construirFechaRecogidaColombia(
      fechaRecogida,
      horaRecogida
    );

    const dependienteId =
      beneficiarioSeleccionado === "TITULAR"
        ? undefined
        : Number(beneficiarioSeleccionado);

    try {
      const creada = await crearReservaMutation.mutateAsync({
        sedeId: Number(sedeId),
        medicamentoId: Number(medicamento.id),
        ...(dependienteId ? { dependienteId } : {}),
        numeroOrdenMedica: ordenLimpia,
        fechaRecogida: fechaRecogidaIso,
      });

      setReservaConfirmada(creada);
      onReservaCreada?.(creada);
    } catch (error) {
      const mensaje = getReservasErrorMessage(
        error,
        "No se pudo completar la reserva. Verifica los datos e inténtalo de nuevo."
      );
      if (
        mensaje.toLowerCase().includes("ya está ocupado") ||
        mensaje.toLowerCase().includes("ya tienes una reserva activa")
      ) {
        const claveSlot = `${sedeId}|${fechaRecogida}|${horaRecogida}`;
        setSlotsOcupadosPorClave((prev) => ({ ...prev, [claveSlot]: true }));
      }
      setErrorForm(mensaje);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="titulo-crear-reserva"
      onCancel={(event) => {
        event.preventDefault();
        onCerrar();
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-[560px] overflow-y-auto rounded-[24px] border border-[#E0E8F3] bg-white p-0 text-[#14285B] shadow-2xl backdrop:bg-[#0B1F5C]/50 backdrop:backdrop-blur-sm"
    >
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#E0E8F3] bg-white px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F1FF] text-[#0755D8]">
            <Pill size={22} aria-hidden="true" />
          </div>

          <div>
            <h2
              id="titulo-crear-reserva"
              className="text-lg font-bold text-[#14285B]"
            >
              Reservar medicamento
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              {medicamento.nombreGenerico} {medicamento.concentracion} ·{" "}
              {medicamento.codigo}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar ventana"
          className="cursor-pointer rounded-xl p-2 text-[#64748B] transition-colors hover:bg-[#E8F1FF] hover:text-[#0755D8]"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </header>

      <div className="p-5 sm:p-6">
        {perfilBloqueado ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <AlertTriangle size={30} aria-hidden="true" />
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-[#14285B]">
                {estadoPerfil?.tieneVerificacionPendiente
                  ? "Verificación de perfil pendiente"
                  : "Completa tus datos obligatorios"}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                {estadoPerfil?.tieneVerificacionPendiente
                  ? "Tienes una actualización de datos pendiente por confirmar. Revisa tu correo y haz clic en el enlace de verificación antes de pedir medicamentos."
                  : `Necesitas llenar tus datos obligatorios (${
                      estadoPerfil?.camposFaltantes?.join(", ") ||
                      "nombre completo, documento de identidad válido, teléfono y correo"
                    }) en Mi perfil para poder pedir medicamentos.`}
              </p>
            </div>

            <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={onCerrar}
                className="cursor-pointer rounded-xl border border-[#DCE4EF] bg-white px-4 py-2.5 text-xs font-bold text-[#475569] hover:bg-[#F1F5F9]"
              >
                Cerrar
              </button>

              <Link
                href="/perfil"
                onClick={onCerrar}
                className="inline-flex items-center justify-center rounded-xl bg-[#0755D8] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0646B3]"
              >
                Ir a Mi perfil
              </Link>
            </div>
          </div>
        ) : reservaConfirmada ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6F7EF] text-[#047857]">
              <CheckCircle2 size={30} aria-hidden="true" />
            </div>

            <div>
              <h3 className="text-lg font-extrabold text-[#14285B]">
                ¡Reserva confirmada!
              </h3>
              <p className="mt-1 text-xs text-[#64748B]">
                Presenta este código al reclamar tu medicamento en la sede.
              </p>
            </div>

            <div className="rounded-2xl border border-[#D6E5FF] bg-[#F5F9FF] p-4">
              <div className="flex items-center justify-center gap-2 text-xs font-semibold text-[#64748B]">
                <Ticket size={16} className="text-[#0755D8]" />
                Código de reserva
              </div>
              <p className="mt-1.5 text-2xl font-extrabold tracking-wider text-[#0755D8]">
                {reservaConfirmada.codigo}
              </p>
            </div>

            <button
              type="button"
              onClick={onCerrar}
              className="w-full cursor-pointer rounded-xl bg-[#0755D8] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0646B3]"
            >
              Listo
            </button>
          </div>
        ) : (
          <form onSubmit={manejarSubmit} className="space-y-4">
            {/* BENEFICIARIO */}
            <div>
              <label
                htmlFor="beneficiario-reserva"
                className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#14285B]"
              >
                <UserRound size={15} className="text-[#0755D8]" />
                Beneficiario de la reserva
              </label>
              <select
                id="beneficiario-reserva"
                value={beneficiarioSeleccionado}
                onChange={(e) => setBeneficiarioSeleccionado(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#DCE4EF] bg-[#F8FAFD] px-3 text-xs font-semibold text-[#14285B] outline-none focus:border-[#0755D8] focus:bg-white"
              >
                <option value="TITULAR">Yo (Paciente titular)</option>
                {dependientes.map((dep) => {
                  const nombre =
                    dep.nombreCompleto?.trim() ||
                    [dep.nombres, dep.apellidos]
                      .filter(Boolean)
                      .join(" ")
                      .trim() ||
                    `Dependiente #${dep.id}`;
                  return (
                    <option key={dep.id} value={String(dep.id)}>
                      {nombre}
                      {dep.parentesco ? ` (${dep.parentesco})` : ""}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* SEDE DE RETIRO */}
            <div>
              <label
                htmlFor="sede-reserva"
                className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#14285B]"
              >
                <MapPin size={15} className="text-[#0755D8]" />
                Sede de retiro
              </label>
              <select
                id="sede-reserva"
                value={sedeId}
                onChange={(e) => setSedeId(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#DCE4EF] bg-[#F8FAFD] px-3 text-xs font-semibold text-[#14285B] outline-none focus:border-[#0755D8] focus:bg-white"
              >
                {sedes.map((sede) => {
                  const cant =
                    medicamento.stockPorSede.find(
                      (item) => item.sedeId === sede.id
                    )?.cantidad ?? 0;
                  return (
                    <option key={sede.id} value={sede.id}>
                      {sede.nombre} ({cant}{" "}
                      {cant === 1 ? "unidad" : "unidades"})
                    </option>
                  );
                })}
              </select>
              <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-[#0755D8]">
                <Clock size={13} aria-hidden="true" />
                Atención lunes a viernes:{" "}
                {formatearHora12Colombia(sedeActual?.horaApertura)} a{" "}
                {formatearHora12Colombia(sedeActual?.horaCierre)}
              </p>
            </div>

            {/* NÚMERO DE FÓRMULA / ORDEN MÉDICA */}
            <div>
              <label
                htmlFor="orden-medica-reserva"
                className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#14285B]"
              >
                <FileText size={15} className="text-[#0755D8]" />
                Número de fórmula / orden médica EPS{" "}
                <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="orden-medica-reserva"
                type="text"
                required
                value={numeroOrdenMedica}
                onChange={(e) => setNumeroOrdenMedica(e.target.value)}
                placeholder="Ej. ORD-2026-98412"
                className="h-11 w-full rounded-xl border border-[#DCE4EF] bg-[#F8FAFD] px-3.5 text-xs text-[#14285B] outline-none placeholder:text-[#94A3B8] focus:border-[#0755D8] focus:bg-white"
              />
            </div>

            {/* DÍA HÁBIL (LUN - VIE) Y HORA DE RECOGIDA */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="relative">
                <label
                  htmlFor="fecha-recogida-reserva"
                  className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#14285B]"
                >
                  <CalendarDays size={15} className="text-[#0755D8]" />
                  Día hábil (lun - vie)
                </label>
                <button
                  id="fecha-recogida-reserva"
                  type="button"
                  onClick={() => setCalendarioAbierto((prev) => !prev)}
                  className="flex h-11 w-full cursor-pointer items-center justify-between rounded-xl border border-[#DCE4EF] bg-[#F8FAFD] px-3.5 text-xs font-semibold text-[#14285B] outline-none hover:border-[#0755D8] focus:border-[#0755D8] focus:bg-white"
                >
                  <span>{formatearFechaCortaEs(fechaRecogida)}</span>
                  <CalendarDays size={15} className="text-[#64748B]" />
                </button>

                {calendarioAbierto && (
                  <div className="absolute left-0 z-20 mt-1.5 w-72 rounded-2xl border border-[#DCE4EF] bg-white p-3 shadow-xl">
                    <div className="mb-2 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => cambiarMes(-1)}
                        className="cursor-pointer rounded-lg p-1 text-[#475569] hover:bg-[#F1F5F9]"
                        aria-label="Mes anterior"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <span className="text-xs font-bold text-[#14285B]">
                        {MESES_ES[mesVista.month]} {mesVista.year}
                      </span>
                      <button
                        type="button"
                        onClick={() => cambiarMes(1)}
                        className="cursor-pointer rounded-lg p-1 text-[#475569] hover:bg-[#F1F5F9]"
                        aria-label="Mes siguiente"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[#64748B]">
                      <span>Lun</span>
                      <span>Mar</span>
                      <span>Mié</span>
                      <span>Jue</span>
                      <span>Vie</span>
                      <span className="text-[#94A3B8]">Sáb</span>
                      <span className="text-[#94A3B8]">Dom</span>
                    </div>

                    <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
                      {diasCalendario.map((celda, idx) => {
                        if (!celda.iso || !celda.dia) {
                          return <span key={`empty-${idx}`} className="h-8" />;
                        }
                        const seleccionada = celda.iso === fechaRecogida;
                        return (
                          <button
                            key={celda.iso}
                            type="button"
                            disabled={celda.deshabilitado}
                            onClick={() => {
                              setFechaRecogida(celda.iso!);
                              setCalendarioAbierto(false);
                              setErrorForm(null);
                            }}
                            className={`h-8 rounded-lg font-semibold transition-colors ${
                              seleccionada
                                ? "bg-[#0755D8] text-white"
                                : celda.deshabilitado
                                  ? "cursor-not-allowed text-[#CBD5E1] line-through"
                                  : "cursor-pointer text-[#14285B] hover:bg-[#E8F1FF] hover:text-[#0755D8]"
                            }`}
                          >
                            {celda.dia}
                          </button>
                        );
                      })}
                    </div>

                    <p className="mt-2.5 border-t border-[#E2E8F0] pt-2 text-[11px] text-[#64748B]">
                      Sábados, domingos y festivos están deshabilitados.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="hora-recogida-reserva"
                  className="mb-1.5 flex items-center gap-2 text-xs font-bold text-[#14285B]"
                >
                  <Clock size={15} className="text-[#0755D8]" />
                  Hora de recogida
                </label>
                <select
                  id="hora-recogida-reserva"
                  value={horaRecogida}
                  onChange={(e) => {
                    setHoraRecogida(e.target.value);
                    setErrorForm(null);
                  }}
                  className="h-11 w-full rounded-xl border border-[#DCE4EF] bg-[#F8FAFD] px-3 text-xs font-semibold text-[#14285B] outline-none focus:border-[#0755D8] focus:bg-white"
                >
                  {franjasHorarias.map((slot) => {
                    const clave = `${sedeId}|${fechaRecogida}|${slot.value}`;
                    const ocupada = Boolean(slotsOcupadosPorClave[clave]);
                    return (
                      <option
                        key={slot.value}
                        value={slot.value}
                        disabled={ocupada}
                      >
                        {slot.label}
                        {ocupada ? " (Ya reservada)" : ""}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            {errorForm && (
              <div
                role="alert"
                className="rounded-xl border border-[#FADADA] bg-[#FEECEC] px-3.5 py-2.5 text-xs font-semibold text-[#B91C1C]"
              >
                {errorForm}
              </div>
            )}

            <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onCerrar}
                className="cursor-pointer rounded-xl border border-[#DCE4EF] bg-white px-4 py-2.5 text-xs font-bold text-[#475569] hover:bg-[#F1F5F9]"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={
                  crearReservaMutation.isPending || stockSedeElegida <= 0
                }
                className="cursor-pointer rounded-xl bg-[#0755D8] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#0646B3] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {crearReservaMutation.isPending
                  ? "Reservando..."
                  : "Confirmar reserva"}
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}