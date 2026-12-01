"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  PackageCheck,
  Pill,
  RefreshCw,
} from "lucide-react";

import { apiClient } from "@/lib/api";
import { Button } from "@/components/ui/button";
import BannerWaves, {
  PAGE_BANNER_CLASS_NAME,
} from "@/components/layout/BannerWaves";

interface ReservaDashboardApi {
  id: number;
  codigoReserva: string;
  estado: string;
  createdAt: string;
  cantidad?: number;
  medicamento?: {
    nombreGenerico?: string;
    nombre?: string;
    concentracion?: string | null;
    presentacion?: string;
  };
  user?: {
    nombreCompleto: string;
  };
  dependiente?: {
    nombres: string;
    apellidos: string;
  } | null;
}

interface OperacionSedeDashboardResponse {
  sedeId: number;
  sedeNombre?: string;
  totalPorAlistar: number;
  semaforo: {
    Verde: number;
    Amarillo: number;
    Rojo: number;
  };
  pendientesAlistamiento: ReservaDashboardApi[];
  listasParaRetiro: ReservaDashboardApi[];
}

function normalizarEstado(estado?: string): string {
  return String(estado ?? "").trim().toUpperCase();
}

function formatearEstadoLegible(estado?: string): string {
  const est = normalizarEstado(estado);
  if (est === "LISTA_PARA_RETIRO") return "Lista para retiro";
  if (est === "PENDIENTE" || est === "ACTIVA") return "Pendiente por alistar";
  if (est === "ENTREGADA" || est === "COMPLETADA") return "Entregada";
  if (est === "RECHAZADA_FARMACIA") return "Rechazada";
  if (est === "CANCELADA" || est === "CANCELADA_USUARIO") return "Cancelada";
  if (est === "VENCIDA" || est === "EXPIRADA") return "Vencida";
  return est.replaceAll("_", " ") || "Sin estado";
}

function esPendienteAlistamiento(estado?: string): boolean {
  const est = normalizarEstado(estado);
  return est === "PENDIENTE" || est === "ACTIVA";
}

function calcularMinutosTranscurridos(fechaIso: string, ahoraMs: number): number {
  const fecha = new Date(fechaIso).getTime();
  if (Number.isNaN(fecha)) return 0;
  return Math.max(0, Math.floor((ahoraMs - fecha) / 60_000));
}

function obtenerSlaReserva(minutos: number): "Verde" | "Amarillo" | "Rojo" {
  if (minutos > 120) return "Rojo";
  if (minutos >= 60) return "Amarillo";
  return "Verde";
}

function formatearMinutos(minutos: number): string {
  if (minutos < 60) return `${minutos} min`;
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return resto > 0 ? `${horas}h ${resto}m` : `${horas}h`;
}

function extraerMensajeError(err: unknown, fallback: string): string {
  const data = (
    err as { response?: { data?: { message?: string | string[] } } }
  )?.response?.data;

  if (Array.isArray(data?.message)) return data.message.join(", ");
  if (typeof data?.message === "string" && data.message.trim()) {
    return data.message;
  }
  if (err instanceof Error && err.message.trim()) return err.message;
  return fallback;
}

export default function FarmaceuticoDashboardPage() {
  const [datos, setDatos] = useState<OperacionSedeDashboardResponse | null>(
    null,
  );
  const [ahoraMs, setAhoraMs] = useState<number>(() => Date.now());
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarDashboard = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const { data } = await apiClient.get<OperacionSedeDashboardResponse>(
        "/reservations/farmacia/sede",
      );
      setDatos(data);
      setAhoraMs(Date.now());
    } catch (err: unknown) {
      setError(
        extraerMensajeError(
          err,
          "No fue posible cargar el resumen operativo de la sede.",
        ),
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void cargarDashboard();
  }, [cargarDashboard]);

  useEffect(() => {
    const timer = window.setInterval(() => setAhoraMs(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const porAlistar = datos?.totalPorAlistar ?? 0;
  const listasRetiro = datos?.listasParaRetiro?.length ?? 0;
  const semaforo = datos?.semaforo ?? { Verde: 0, Amarillo: 0, Rojo: 0 };
  const colaSolicitudes = [
    ...(datos?.pendientesAlistamiento ?? []),
    ...(datos?.listasParaRetiro ?? []),
  ];

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-[1800px] flex-col gap-3 p-3">
      <header
        aria-labelledby="farmaceutico-dashboard-title"
        className={PAGE_BANNER_CLASS_NAME}
      >
        <BannerWaves />

        <div className="relative z-10 flex w-full flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold">
              Operación farmacéutica · {datos?.sedeNombre ?? "Sede asignada"}
            </p>
            <h1
              id="farmaceutico-dashboard-title"
              className="text-[26px] font-extrabold tracking-tight sm:text-[30px]"
            >
              Panel de control de la sede
            </h1>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-[#E1EDFF] sm:text-sm">
              Monitorea las reservas por alistar, el semáforo SLA y el acceso a
              ventanilla e inventario.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={cargando}
              onClick={() => void cargarDashboard()}
              className="gap-1.5 rounded-xl border-white/30 bg-white text-xs font-semibold text-[#14285B] hover:bg-[#E8F1FF]"
            >
              <RefreshCw
                size={15}
                className={cargando ? "animate-spin" : ""}
                aria-hidden="true"
              />
              Actualizar
            </Button>

            <Link
              href="/farmaceutico/solicitudes"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-semibold text-[#0755D8] hover:bg-[#E8F1FF]"
            >
              Ver solicitudes
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle size={18} className="shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void cargarDashboard()}
            className="h-8 rounded-lg border-red-200 bg-white px-3 text-xs font-semibold text-red-700"
          >
            Reintentar
          </Button>
        </div>
      )}

      {/* INDICADORES PRINCIPALES */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-2xl border border-[#DCE9F8] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Por alistar
            </span>
            <ClipboardList size={18} className="text-[#0755D8]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#14285B]">
            {cargando ? "—" : porAlistar}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Reservas pendientes de preparación
          </p>
        </article>

        <article className="rounded-2xl border border-[#DCE9F8] bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Listas para retiro
            </span>
            <PackageCheck size={18} className="text-[#059669]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#14285B]">
            {cargando ? "—" : listasRetiro}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Alistadas y esperando en ventanilla
          </p>
        </article>

        <Link
          href="/farmaceutico/entregas"
          className="rounded-2xl border border-[#DCE9F8] bg-white p-4 transition-colors hover:border-[#0755D8]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Ventanilla y entregas
            </span>
            <CheckCircle2 size={18} className="text-[#0755D8]" />
          </div>
          <p className="mt-2 text-base font-bold text-[#0755D8]">
            Confirmar despacho
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Verifica 4 puntos y entrega por código
          </p>
        </Link>

        <Link
          href="/farmaceutico/inventario"
          className="rounded-2xl border border-[#DCE9F8] bg-white p-4 transition-colors hover:border-[#0755D8]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              Inventario de sede
            </span>
            <Pill size={18} className="text-[#0755D8]" />
          </div>
          <p className="mt-2 text-base font-bold text-[#0755D8]">
            Ingreso EAN-13 y stock
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Registra lotes y consulta existencias
          </p>
        </Link>
      </section>

      {/* SEMÁFORO SLA */}
      <section className="rounded-2xl border border-[#DCE9F8] bg-white p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <Clock size={18} className="text-[#0755D8]" />
          <h2 className="text-sm font-bold text-[#14285B]">
            Semáforo SLA de alistamiento (pendientes)
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
            <p className="text-xs font-semibold text-emerald-800">
              Verde (&lt; 60 min)
            </p>
            <p className="mt-1 text-2xl font-bold text-emerald-900">
              {cargando ? "—" : semaforo.Verde}
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
            <p className="text-xs font-semibold text-amber-800">
              Amarillo (60 – 120 min)
            </p>
            <p className="mt-1 text-2xl font-bold text-amber-900">
              {cargando ? "—" : semaforo.Amarillo}
            </p>
          </div>

          <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5">
            <p className="text-xs font-semibold text-red-800">
              Rojo (&gt; 120 min)
            </p>
            <p className="mt-1 text-2xl font-bold text-red-900">
              {cargando ? "—" : semaforo.Rojo}
            </p>
          </div>
        </div>
      </section>

      {/* COLA ACTIVA DE LA SEDE */}
      <section className="rounded-2xl border border-[#DCE9F8] bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#14285B]">
            Cola activa en sede ({colaSolicitudes.length})
          </h2>
          <Link
            href="/farmaceutico/solicitudes"
            className="text-xs font-semibold text-[#0755D8] hover:underline"
          >
            Gestionar todas
          </Link>
        </div>

        {cargando ? (
          <p className="py-6 text-center text-xs text-[#64748B]">
            Cargando solicitudes de la sede...
          </p>
        ) : colaSolicitudes.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#64748B]">
            No hay solicitudes pendientes o listas para retiro en este momento.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-[#E2EAF4] text-xs text-[#64748B]">
                  <th className="pb-2.5 pr-4 font-semibold">Código</th>
                  <th className="pb-2.5 pr-4 font-semibold">Paciente</th>
                  <th className="pb-2.5 pr-4 font-semibold">Medicamento</th>
                  <th className="pb-2.5 pr-4 font-semibold">Estado</th>
                  <th className="pb-2.5 pr-4 font-semibold">Espera / SLA</th>
                  <th className="pb-2.5 text-right font-semibold">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF3F9]">
                {colaSolicitudes.slice(0, 8).map((item) => {
                  const esPendiente = esPendienteAlistamiento(item.estado);
                  const minutos = calcularMinutosTranscurridos(
                    item.createdAt,
                    ahoraMs,
                  );
                  const sla = obtenerSlaReserva(minutos);
                  const paciente = item.dependiente
                    ? `${item.dependiente.nombres} ${item.dependiente.apellidos}`.trim()
                    : (item.user?.nombreCompleto ?? "Paciente");
                  const medicamento =
                    item.medicamento?.nombreGenerico ??
                    item.medicamento?.nombre ??
                    "Medicamento";

                  const badgeSla =
                    sla === "Rojo"
                      ? "bg-red-100 text-red-800"
                      : sla === "Amarillo"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800";

                  const destinoAccion = esPendiente
                    ? `/farmaceutico/solicitudes?codigo=${encodeURIComponent(item.codigoReserva)}`
                    : `/farmaceutico/entregas?codigo=${encodeURIComponent(item.codigoReserva)}`;

                  return (
                    <tr key={item.id} className="text-[#14285B]">
                      <td className="py-3 pr-4 font-bold text-[#0755D8]">
                        {item.codigoReserva}
                      </td>
                      <td className="py-3 pr-4">{paciente}</td>
                      <td className="py-3 pr-4">
                        {medicamento}
                        {item.cantidad ? ` (x${item.cantidad})` : ""}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            esPendiente
                              ? "bg-amber-50 text-amber-800"
                              : "bg-sky-50 text-sky-800"
                          }`}
                        >
                          {formatearEstadoLegible(item.estado)}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        {esPendiente ? (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${badgeSla}`}
                          >
                            {sla} · {formatearMinutos(minutos)}
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-[#64748B]">
                            Alistado · —
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          href={destinoAccion}
                          className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                            esPendiente
                              ? "bg-[#0755D8] text-white hover:bg-[#0647B5]"
                              : "border border-[#0755D8]/30 bg-[#EEF5FF] text-[#0755D8] hover:bg-[#DCEBFF]"
                          }`}
                        >
                          {esPendiente ? "Alistar" : "Ir a entrega"}
                          <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}