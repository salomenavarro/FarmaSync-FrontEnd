"use client";

import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  MapPin,
  PackageCheck,
  Pill,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import type {
  ReservaEntrega,
  VerificacionesEntrega,
} from "../types";

import {
  esReservaCanceladaOVencida,
  esReservaEntregada,
  formatearFechaEntrega,
  normalizarEstadoEntrega,
} from "../utils/entregas.utils";

interface EntregaDetalleProps {
  reserva: ReservaEntrega;
  mensajeEstado: string;
  verificaciones: VerificacionesEntrega;
  verificacionesCompletas: boolean;
  permiteVerificacion: boolean;
  cantidadVerificaciones: number;
  confirmando?: boolean;
  errorAccion?: string | null;
  actualizarVerificacion: (
    campo: keyof VerificacionesEntrega,
    valor: boolean,
  ) => void;
  onConfirmarEntrega?: () => Promise<void>;
}

const CAMPOS_VERIFICACION: {
  campo: keyof VerificacionesEntrega;
  titulo: string;
  descripcion: string;
}[] = [
  {
    campo: "pacienteVerificado",
    titulo: "Identidad del beneficiario",
    descripcion: "Se verificó la identidad de la persona beneficiaria.",
  },
  {
    campo: "ordenMedicaVerificada",
    titulo: "Orden médica",
    descripcion: "Se comprobó la fórmula médica correspondiente.",
  },
  {
    campo: "medicamentoVerificado",
    titulo: "Medicamento correcto",
    descripcion: "El medicamento coincide con la reserva.",
  },
  {
    campo: "cantidadVerificada",
    titulo: "Cantidad correcta",
    descripcion: "La cantidad coincide con la registrada en la reserva.",
  },
];

function CampoInformacion({
  etiqueta,
  valor,
}: {
  etiqueta: string;
  valor: string | number;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-[#64748B]">{etiqueta}</p>

      <p className="mt-1 wrap-break-word text-sm font-semibold text-[#14285B]">
        {valor}
      </p>
    </div>
  );
}

export default function EntregaDetalle({
  reserva,
  mensajeEstado,
  verificaciones,
  verificacionesCompletas,
  permiteVerificacion,
  cantidadVerificaciones,
  confirmando = false,
  errorAccion,
  actualizarVerificacion,
  onConfirmarEntrega,
}: EntregaDetalleProps) {
  const estadoRaw = normalizarEstadoEntrega(reserva.estado);
  const esEntregaDirecta =
    permiteVerificacion &&
    (estadoRaw === "PENDIENTE" || estadoRaw === "ACTIVA");

  const estadoVisual = esReservaEntregada(reserva)
    ? {
        texto: "Entregada",
        estilos: "bg-[#E4F6EC] text-[#15803D]",
      }
    : esReservaCanceladaOVencida(reserva)
      ? {
          texto:
            estadoRaw === "RECHAZADA_FARMACIA"
              ? "Rechazada"
              : estadoRaw === "VENCIDA" || estadoRaw === "EXPIRADA"
                ? "Vencida"
                : "Cancelada",
          estilos:
            estadoRaw === "VENCIDA" || estadoRaw === "EXPIRADA"
              ? "bg-slate-100 text-slate-600"
              : "bg-red-50 text-red-700",
        }
      : permiteVerificacion
        ? {
            texto:
              estadoRaw === "LISTA_PARA_RETIRO"
                ? "Lista para retiro"
                : "Pendiente",
            estilos: "bg-[#FFF3D6] text-[#92400E]",
          }
        : {
            texto: "No disponible",
            estilos: "bg-slate-100 text-slate-600",
          };

  return (
    <section
      aria-labelledby="detalle-entrega-titulo"
      className="min-w-0 rounded-[22px] border border-[#DCE9F8] bg-white p-4 shadow-[0_3px_12px_rgba(20,40,91,0.04)] sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F1FF] text-[#0755D8]">
            <ClipboardList size={23} aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <h2
              id="detalle-entrega-titulo"
              className="text-base font-bold text-[#14285B] sm:text-lg"
            >
              Detalle de la reserva
            </h2>

            <p className="mt-1 text-sm text-[#64748B]">
              Código:{" "}
              <span className="font-semibold text-[#0755D8]">
                {reserva.codigo}
              </span>
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${estadoVisual.estilos}`}
        >
          {estadoVisual.texto}
        </span>
      </div>

      <div
        role="status"
        className={`mt-4 flex items-start gap-2.5 rounded-xl border p-3 ${
          permiteVerificacion
            ? "border-[#FDE3B0] bg-[#FFF8E8] text-[#92400E]"
            : esReservaEntregada(reserva)
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-slate-200 bg-slate-50 text-slate-600"
        }`}
      >
        {esReservaEntregada(reserva) ? (
          <CheckCircle2
            size={19}
            className="shrink-0"
            aria-hidden="true"
          />
        ) : (
          <AlertCircle size={19} className="shrink-0" aria-hidden="true" />
        )}

        <p className="text-sm leading-relaxed">{mensajeEstado}</p>
      </div>

      {esEntregaDirecta && (
        <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-xs text-[#1E40AF]">
          <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            <strong>Mecanismo a prueba de fallos:</strong> esta reserva no
            figuraba como alistada previamente; al confirmar la entrega en
            ventanilla se registrará el alistamiento directo y la auditoría
            completa.
          </span>
        </div>
      )}

      {errorAccion && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{errorAccion}</span>
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-3 xl:grid-cols-2">
        <article className="rounded-2xl border border-[#E2EAF4] bg-[#F8FAFD] p-4">
          <div className="mb-4 flex items-center gap-2">
            <UserRound
              size={19}
              className="text-[#0755D8]"
              aria-hidden="true"
            />

            <h3 className="text-sm font-bold text-[#14285B]">
              Información del beneficiario
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <CampoInformacion
                etiqueta="Nombre completo"
                valor={reserva.beneficiario.nombreCompleto}
              />
            </div>

            <CampoInformacion
              etiqueta="Tipo de beneficiario"
              valor={
                reserva.beneficiario.tipo === "TITULAR"
                  ? "Titular"
                  : "Dependiente"
              }
            />

            <CampoInformacion
              etiqueta="Documento"
              valor={
                reserva.beneficiario.numeroDocumento
                  ? `****${reserva.beneficiario.numeroDocumento.slice(-4)}`
                  : "No disponible"
              }
            />

            <div className="sm:col-span-2">
              <CampoInformacion
                etiqueta="Número de orden médica"
                valor={reserva.numeroOrdenMedica ?? "No disponible"}
              />
            </div>
          </div>
        </article>

        <article className="rounded-2xl border border-[#E2EAF4] bg-[#F8FAFD] p-4">
          <div className="mb-4 flex items-center gap-2">
            <Pill size={19} className="text-[#0755D8]" aria-hidden="true" />

            <h3 className="text-sm font-bold text-[#14285B]">
              Información del medicamento
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <CampoInformacion
                etiqueta="Medicamento"
                valor={reserva.medicamento.nombre}
              />
            </div>

            <CampoInformacion
              etiqueta="Concentración"
              valor={reserva.medicamento.concentracion}
            />

            <CampoInformacion
              etiqueta="Presentación"
              valor={reserva.medicamento.presentacion}
            />

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between rounded-xl border border-[#D6E5FF] bg-[#EDF5FF] px-4 py-3">
                <span className="text-sm font-medium text-[#0755D8]">
                  Cantidad reservada
                </span>

                <span className="text-xl font-bold text-[#0755D8]">
                  {reserva.medicamento.cantidad}
                </span>
              </div>
            </div>
          </div>
        </article>

        <article className="rounded-2xl border border-[#E2EAF4] bg-[#F8FAFD] p-4">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays
              size={19}
              className="text-[#0755D8]"
              aria-hidden="true"
            />

            <h3 className="text-sm font-bold text-[#14285B]">
              Fechas de la reserva
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CampoInformacion
              etiqueta="Fecha de creación"
              valor={formatearFechaEntrega(reserva.fechaCreacion)}
            />

            <CampoInformacion
              etiqueta="Fecha de retiro"
              valor={formatearFechaEntrega(reserva.fechaRetiro)}
            />

            <CampoInformacion
              etiqueta="Fecha de vencimiento"
              valor={formatearFechaEntrega(reserva.fechaVencimiento)}
            />

            {reserva.fechaEntrega && (
              <CampoInformacion
                etiqueta="Fecha de entrega"
                valor={formatearFechaEntrega(reserva.fechaEntrega)}
              />
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-[#E2EAF4] bg-[#F8FAFD] p-4">
          <div className="mb-4 flex items-center gap-2">
            <MapPin size={19} className="text-[#0755D8]" aria-hidden="true" />

            <h3 className="text-sm font-bold text-[#14285B]">
              Sede farmacéutica
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <CampoInformacion
                etiqueta="Nombre de la sede"
                valor={reserva.sede.nombre}
              />
            </div>

            <CampoInformacion
              etiqueta="Dirección"
              valor={reserva.sede.direccion}
            />

            <CampoInformacion
              etiqueta="Ciudad"
              valor={reserva.sede.ciudad}
            />
          </div>
        </article>
      </div>

      {permiteVerificacion && (
        <div className="mt-5 rounded-2xl border border-[#DCE9F8] p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F1FF] text-[#0755D8]">
              <ClipboardCheck size={22} aria-hidden="true" />
            </div>

            <div>
              <h3 className="text-base font-bold text-[#14285B]">
                Verificaciones previas a la entrega
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
                Comprueba cada uno de los siguientes puntos antes de confirmar
                la entrega.
              </p>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#64748B]">
                Verificaciones completadas
              </span>

              <span className="text-sm font-bold text-[#14285B]">
                {cantidadVerificaciones}/4
              </span>
            </div>

            <div
              role="progressbar"
              aria-label="Verificaciones completadas"
              aria-valuemin={0}
              aria-valuemax={4}
              aria-valuenow={cantidadVerificaciones}
              className="h-2 overflow-hidden rounded-full bg-[#E8EEF6]"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  verificacionesCompletas ? "bg-[#059669]" : "bg-[#0755D8]"
                }`}
                style={{
                  width: `${(cantidadVerificaciones / 4) * 100}%`,
                }}
              />
            </div>
          </div>

          <fieldset className="mt-4 grid grid-cols-1 gap-3 xl:grid-cols-2">
            <legend className="sr-only">Comprobaciones de entrega</legend>

            {CAMPOS_VERIFICACION.map((item) => (
              <label
                key={item.campo}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                  verificaciones[item.campo]
                    ? "border-[#A7DFC1] bg-[#F0FDF4]"
                    : "border-[#E2EAF4] bg-[#F8FAFD] hover:border-[#BFD3EF]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={verificaciones[item.campo]}
                  disabled={confirmando}
                  onChange={(event) =>
                    actualizarVerificacion(item.campo, event.target.checked)
                  }
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#0755D8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0755D8]"
                />

                <div className="min-w-0">
                  <span className="block text-sm font-semibold text-[#14285B]">
                    {item.titulo}
                  </span>

                  <span className="mt-1 block text-xs leading-relaxed text-[#64748B]">
                    {item.descripcion}
                  </span>
                </div>
              </label>
            ))}
          </fieldset>

          {verificacionesCompletas && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-green-700"
            >
              <ShieldCheck
                size={19}
                className="shrink-0"
                aria-hidden="true"
              />

              <p className="text-sm font-medium">
                Todas las verificaciones fueron completadas.
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-3 border-t border-[#E2EAF4] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-105 text-xs leading-relaxed text-[#64748B]">
              Al confirmar, el estado cambia a <strong>Entregada</strong> y se
              registra la auditoría en la sede.
            </p>

            <Button
              type="button"
              disabled={
                !verificacionesCompletas || confirmando || !onConfirmarEntrega
              }
              onClick={() => void onConfirmarEntrega?.()}
              className="h-11 shrink-0 gap-2 rounded-xl bg-[#059669] px-5 font-semibold text-white hover:bg-[#047857] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <PackageCheck size={19} aria-hidden="true" />
              {confirmando ? "Confirmando..." : "Confirmar entrega"}
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}