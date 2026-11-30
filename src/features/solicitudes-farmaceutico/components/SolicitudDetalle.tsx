"use client";

import { useEffect, useRef, useState } from "react";

import {
  AlertCircle,
  Ban,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  FileText,
  MapPin,
  Pill,
  Printer,
  Tag,
  UserRound,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import type { SolicitudFarmaceutico } from "../types";
import { normalizarEstadoSolicitud } from "../utils/solicitudes.utils";

interface SolicitudDetalleProps {
  solicitud: SolicitudFarmaceutico;
  cerrarDetalle: () => void;
  procesando?: boolean;
  onAlistar?: (
    codigoReserva: string,
    metodo: "POS" | "MANUAL",
  ) => Promise<void>;
  onRechazar?: (codigoReserva: string, motivo: string) => Promise<void>;
}

const estilosEstado = {
  ACTIVA: {
    texto: "Pendiente",
    clase: "bg-[#FFF3DC] text-[#8A5A00]",
  },
  COMPLETADA: {
    texto: "Entregada",
    clase: "bg-[#E4F6EC] text-[#13693D]",
  },
  CANCELADA: {
    texto: "Cancelada",
    clase: "bg-[#FDE8E8] text-[#B42318]",
  },
  VENCIDA: {
    texto: "Vencida",
    clase: "bg-[#F1F5F9] text-[#475569]",
  },
};

function formatearFecha(fecha?: string): string {
  if (!fecha) {
    return "No disponible";
  }

  const valor = new Date(fecha);

  if (Number.isNaN(valor.getTime())) {
    return "No disponible";
  }

  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(valor);
}

interface CampoDetalleProps {
  etiqueta: string;
  valor: string | number;
}

function CampoDetalle({ etiqueta, valor }: CampoDetalleProps) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-[#64748B]">{etiqueta}</dt>

      <dd className="mt-1 break-words text-sm font-medium text-[#14285B]">
        {valor}
      </dd>
    </div>
  );
}

export default function SolicitudDetalle({
  solicitud,
  cerrarDetalle,
  procesando = false,
  onAlistar,
  onRechazar,
}: SolicitudDetalleProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [mostrarRechazo, setMostrarRechazo] = useState(false);
  const [motivoRechazo, setMotivoRechazo] = useState("");
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [exitoAccion, setExitoAccion] = useState<string | null>(null);

  const estado = normalizarEstadoSolicitud(solicitud.estado);
  const estiloEstado = estilosEstado[estado];
  const puedeGestionar =
    estado === "ACTIVA" && String(solicitud.estado) !== "LISTA_PARA_RETIRO";

  useEffect(() => {
    const dialogo = dialogRef.current;

    if (dialogo && !dialogo.open) {
      dialogo.showModal();
    }

    return () => {
      if (dialogo?.open) {
        dialogo.close();
      }
    };
  }, []);

  useEffect(() => {
    setMostrarRechazo(false);
    setMotivoRechazo("");
    setErrorAccion(null);
    setExitoAccion(null);
  }, [solicitud.id]);

  async function manejarAlistar(metodo: "POS" | "MANUAL") {
    if (!onAlistar) return;
    setErrorAccion(null);
    setExitoAccion(null);

    try {
      await onAlistar(solicitud.codigo, metodo);
      if (metodo === "POS") {
        window.print();
      }
      setExitoAccion(
        metodo === "POS"
          ? `Reserva ${solicitud.codigo} marcada como Lista para retiro (tirilla POS).`
          : `Reserva ${solicitud.codigo} marcada como Lista para retiro (etiquetado manual).`,
      );
      cerrarDetalle();
    } catch (err: unknown) {
      const apiMsg = (
        err as { response?: { data?: { message?: string | string[] } } }
      )?.response?.data?.message;
      setErrorAccion(
        Array.isArray(apiMsg)
          ? apiMsg.join(", ")
          : typeof apiMsg === "string" && apiMsg.trim()
            ? apiMsg
            : "No fue posible alistar la reserva.",
      );
    }
  }

  async function manejarConfirmarRechazo() {
    if (!onRechazar) return;
    const motivoLimpio = motivoRechazo.trim();
    if (motivoLimpio.length < 5) {
      setErrorAccion(
        "Ingresa un motivo de al menos 5 caracteres (ej. Fórmula vencida / Inconsistencia).",
      );
      return;
    }

    setErrorAccion(null);
    setExitoAccion(null);

    try {
      await onRechazar(solicitud.codigo, motivoLimpio);
      setExitoAccion(
        `Reserva ${solicitud.codigo} rechazada y stock devuelto al inventario.`,
      );
      cerrarDetalle();
    } catch (err: unknown) {
      const apiMsg = (
        err as { response?: { data?: { message?: string | string[] } } }
      )?.response?.data?.message;
      setErrorAccion(
        Array.isArray(apiMsg)
          ? apiMsg.join(", ")
          : typeof apiMsg === "string" && apiMsg.trim()
            ? apiMsg
            : "No fue posible rechazar la reserva.",
      );
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="titulo-detalle-solicitud"
      onCancel={(event) => {
        event.preventDefault();
        if (!procesando) cerrarDetalle();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !procesando) {
          cerrarDetalle();
        }
      }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-24px)] max-w-[720px] overflow-hidden rounded-[24px] border-0 bg-white p-0 text-[#14285B] shadow-[0_24px_80px_rgba(11,31,92,0.25)] backdrop:bg-[#0B1F5C]/45 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[90dvh] flex-col">
        <header className="flex shrink-0 items-start justify-between gap-3 bg-gradient-to-r from-[#0B1F5C] via-[#0755D8] to-[#0876E9] p-5 text-white sm:p-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
              <ClipboardList size={25} aria-hidden="true" />
            </div>

            <div className="min-w-0">
              <p className="text-xs text-blue-100">Gestión de solicitudes</p>

              <h2
                id="titulo-detalle-solicitud"
                className="mt-1 text-lg font-bold sm:text-xl"
              >
                Detalle de solicitud
              </h2>

              <p className="mt-1 break-words text-sm text-blue-50">
                {solicitud.codigo}
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={procesando}
            onClick={cerrarDetalle}
            aria-label="Cerrar detalle"
            autoFocus
            className="h-9 w-9 shrink-0 rounded-xl border-white/20 bg-white/10 p-0 text-white hover:bg-white/20 focus-visible:ring-white"
          >
            <X size={20} aria-hidden="true" />
          </Button>
        </header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE9F8] bg-[#F5F9FF] p-4">
            <div>
              <p className="text-xs text-[#64748B]">Código de reserva</p>

              <p className="mt-1 font-bold text-[#0755D8]">{solicitud.codigo}</p>
            </div>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                String(solicitud.estado) === "LISTA_PARA_RETIRO"
                  ? "bg-[#E0F2FE] text-[#0369A1]"
                  : estiloEstado.clase
              }`}
            >
              {String(solicitud.estado) === "LISTA_PARA_RETIRO"
                ? "Lista para retiro"
                : estiloEstado.texto}
            </span>
          </div>

          {errorAccion && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-700"
            >
              <AlertCircle size={18} className="shrink-0" aria-hidden="true" />
              <span>{errorAccion}</span>
            </div>
          )}

          {exitoAccion && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-medium text-emerald-800"
            >
              <CheckCircle2
                size={18}
                className="shrink-0"
                aria-hidden="true"
              />
              <span>{exitoAccion}</span>
            </div>
          )}

          <section className="rounded-2xl border border-[#DCE9F8] p-4">
            <div className="mb-4 flex items-center gap-2">
              <UserRound
                size={20}
                className="text-[#0755D8]"
                aria-hidden="true"
              />

              <h3 className="text-sm font-semibold">Información del paciente</h3>
            </div>

            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CampoDetalle
                etiqueta="Nombre completo"
                valor={solicitud.beneficiario.nombreCompleto}
              />

              <CampoDetalle
                etiqueta="Tipo de beneficiario"
                valor={
                  solicitud.beneficiario.tipo === "TITULAR"
                    ? "Titular"
                    : "Dependiente"
                }
              />

              <CampoDetalle
                etiqueta="Número de documento"
                valor={solicitud.beneficiario.numeroDocumento || "No disponible"}
              />
            </dl>
          </section>

          <section className="rounded-2xl border border-[#DCE9F8] p-4">
            <div className="mb-4 flex items-center gap-2">
              <Pill size={20} className="text-[#0755D8]" aria-hidden="true" />

              <h3 className="text-sm font-semibold">Medicamento solicitado</h3>
            </div>

            <dl className="grid grid-cols-2 gap-4">
              <CampoDetalle
                etiqueta="Medicamento"
                valor={solicitud.medicamento.nombre}
              />

              <CampoDetalle
                etiqueta="Concentración"
                valor={solicitud.medicamento.concentracion || "No disponible"}
              />

              <CampoDetalle
                etiqueta="Presentación"
                valor={solicitud.medicamento.presentacion || "No disponible"}
              />

              <CampoDetalle
                etiqueta="Cantidad solicitada"
                valor={solicitud.medicamento.cantidad}
              />
            </dl>
          </section>

          <section className="rounded-2xl border border-[#DCE9F8] p-4">
            <div className="mb-4 flex items-center gap-2">
              <FileText
                size={20}
                className="text-[#0755D8]"
                aria-hidden="true"
              />

              <h3 className="text-sm font-semibold">Orden médica</h3>
            </div>

            <dl>
              <CampoDetalle
                etiqueta="Número de orden médica"
                valor={solicitud.numeroOrdenMedica || "No disponible"}
              />
            </dl>
          </section>

          <section className="rounded-2xl border border-[#DCE9F8] p-4">
            <div className="mb-4 flex items-center gap-2">
              <CalendarDays
                size={20}
                className="text-[#0755D8]"
                aria-hidden="true"
              />

              <h3 className="text-sm font-semibold">Fechas de la reserva</h3>
            </div>

            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CampoDetalle
                etiqueta="Fecha de solicitud"
                valor={formatearFecha(solicitud.fechaCreacion)}
              />

              <CampoDetalle
                etiqueta="Fecha de recogida"
                valor={formatearFecha(solicitud.fechaRetiro)}
              />

              <CampoDetalle
                etiqueta="Fecha de vencimiento"
                valor={formatearFecha(solicitud.fechaVencimiento)}
              />

              {solicitud.fechaEntrega && (
                <CampoDetalle
                  etiqueta="Fecha de entrega"
                  valor={formatearFecha(solicitud.fechaEntrega)}
                />
              )}

              {solicitud.fechaCancelacion && (
                <CampoDetalle
                  etiqueta="Fecha de cancelación"
                  valor={formatearFecha(solicitud.fechaCancelacion)}
                />
              )}
            </dl>
          </section>

          <section className="rounded-2xl border border-[#DCE9F8] p-4">
            <div className="mb-4 flex items-center gap-2">
              <MapPin
                size={20}
                className="text-[#0755D8]"
                aria-hidden="true"
              />

              <h3 className="text-sm font-semibold">Sede de recogida</h3>
            </div>

            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CampoDetalle
                etiqueta="Nombre de la sede"
                valor={solicitud.sede.nombre}
              />

              <CampoDetalle
                etiqueta="Ciudad"
                valor={solicitud.sede.ciudad}
              />

              <CampoDetalle
                etiqueta="Dirección"
                valor={solicitud.sede.direccion || "No disponible"}
              />
            </dl>
          </section>

          {puedeGestionar && mostrarRechazo && (
            <section className="rounded-2xl border border-red-200 bg-red-50/70 p-4">
              <label
                htmlFor="motivo-rechazo-solicitud"
                className="block text-xs font-bold text-red-900"
              >
                Motivo del rechazo (el medicamento volverá al stock de la sede)
              </label>
              <input
                id="motivo-rechazo-solicitud"
                type="text"
                value={motivoRechazo}
                onChange={(e) => setMotivoRechazo(e.target.value)}
                placeholder="Ej. Fórmula vencida / Inconsistencia en orden médica"
                disabled={procesando}
                className="mt-2 h-10 w-full rounded-xl border border-red-300 bg-white px-3 text-sm text-[#14285B] focus:border-red-500 focus:outline-none"
              />
              <div className="mt-3 flex flex-wrap justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={procesando}
                  onClick={() => {
                    setMostrarRechazo(false);
                    setMotivoRechazo("");
                    setErrorAccion(null);
                  }}
                  className="rounded-xl border-[#CBD5E1] bg-white text-xs text-[#475569]"
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  disabled={procesando}
                  onClick={() => void manejarConfirmarRechazo()}
                  className="gap-1.5 rounded-xl bg-red-600 text-xs font-semibold text-white hover:bg-red-700"
                >
                  <Ban size={15} aria-hidden="true" />
                  {procesando ? "Rechazando..." : "Confirmar rechazo"}
                </Button>
              </div>
            </section>
          )}
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#E8EEF6] bg-white p-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            {puedeGestionar && onRechazar && (
              <Button
                type="button"
                variant="outline"
                disabled={procesando}
                onClick={() => {
                  setMostrarRechazo((prev) => !prev);
                  setErrorAccion(null);
                }}
                className="gap-1.5 rounded-xl border-red-200 bg-red-50 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Ban size={15} aria-hidden="true" />
                Rechazar reserva
              </Button>
            )}

            {puedeGestionar && onAlistar && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  disabled={procesando}
                  onClick={() => void manejarAlistar("MANUAL")}
                  className="gap-1.5 rounded-xl border-[#B9C9DE] text-xs font-semibold text-[#14285B] hover:bg-[#F3F8FF]"
                >
                  <Tag size={15} className="text-[#0755D8]" aria-hidden="true" />
                  {procesando ? "Procesando..." : "Etiquetado manual"}
                </Button>

                <Button
                  type="button"
                  disabled={procesando}
                  onClick={() => void manejarAlistar("POS")}
                  className="gap-1.5 rounded-xl bg-[#0755D8] text-xs font-semibold text-white hover:bg-[#0647B5]"
                >
                  <Printer size={15} aria-hidden="true" />
                  {procesando
                    ? "Alistando..."
                    : "Alistar e imprimir tirilla POS"}
                </Button>
              </>
            )}
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={procesando}
            onClick={cerrarDetalle}
            className="w-full rounded-xl border-[#DCE4EF] px-5 py-2.5 text-xs font-semibold text-[#14285B] hover:bg-[#F5F9FF] sm:w-auto"
          >
            Cerrar detalle
          </Button>
        </footer>
      </div>
    </dialog>
  );
}