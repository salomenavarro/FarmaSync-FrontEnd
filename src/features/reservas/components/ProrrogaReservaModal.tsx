"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CalendarClock, Clock, X } from "lucide-react";
import { useDisponibilidadProrroga } from "../hooks/useSolicitarProrroga";
import type { Reserva } from "../types";

type ProrrogaReservaModalProps = {
  reserva: Reserva | null;
  onClose: () => void;
  onConfirmar: (reservaId: number, horaRecogida: string) => Promise<void>;
  enviando: boolean;
  errorExterno?: string;
};

export default function ProrrogaReservaModal({
  reserva,
  onClose,
  onConfirmar,
  enviando,
  errorExterno,
}: ProrrogaReservaModalProps) {
  const [horaSeleccionada, setHoraSeleccionada] = useState("");
  const [errorLocal, setErrorLocal] = useState("");

  const { data, isLoading, isError, error } = useDisponibilidadProrroga(
    reserva?.id ?? null,
    Boolean(reserva)
  );

  useEffect(() => {
    setHoraSeleccionada("");
    setErrorLocal("");
  }, [reserva?.id]);

  useEffect(() => {
    if (data?.franjas && !horaSeleccionada) {
      const primeraLibre = data.franjas.find((f) => f.disponible);
      if (primeraLibre) {
        setHoraSeleccionada(primeraLibre.value);
      }
    }
  }, [data, horaSeleccionada]);

  if (!reserva) return null;

  const mensajeError =
    errorExterno ||
    errorLocal ||
    (isError && error instanceof Error ? error.message : "");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!reserva) return;

    if (!horaSeleccionada) {
      setErrorLocal(
        "Selecciona una hora disponible para el siguiente día hábil."
      );
      return;
    }

    setErrorLocal("");
    await onConfirmar(reserva.id, horaSeleccionada);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-prorroga"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F5C]/50 p-4 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E0E8F3] bg-white p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-[#E8EDF5] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F1FF] text-[#0755D8]">
              <CalendarClock size={20} aria-hidden="true" />
            </div>
            <div>
              <h2
                id="titulo-modal-prorroga"
                className="text-base font-bold text-[#14285B]"
              >
                Solicitar prórroga · {reserva.codigo}
              </h2>
              <p className="text-xs text-[#64748B]">
                Solo disponible para el siguiente día hábil
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de prórroga"
            className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5FB]"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {isLoading ? (
            <p className="py-6 text-center text-sm text-[#64748B]">
              Consultando horarios disponibles para el siguiente día hábil...
            </p>
          ) : data ? (
            <>
              <div className="rounded-xl bg-[#F5F9FF] p-3 text-xs text-[#14285B]">
                <p className="font-semibold">
                  Día reprogramado:{" "}
                  <span className="capitalize">{data.fechaSiguienteTexto}</span>
                </p>
                <p className="mt-0.5 text-[#526582]">
                  Sede: {data.sedeNombre}
                </p>
              </div>

              {!data.hayDisponibilidad ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-[#92400E]"
                >
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <p>
                    No hay horarios disponibles para el día siguiente en esta
                    sede. No es posible solicitar prórroga.
                  </p>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="select-hora-prorroga"
                    className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#14285B]"
                  >
                    <Clock size={14} aria-hidden="true" />
                    Elige la hora de recogida
                  </label>
                  <select
                    id="select-hora-prorroga"
                    value={horaSeleccionada}
                    onChange={(e) => {
                      setHoraSeleccionada(e.target.value);
                      setErrorLocal("");
                    }}
                    className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#0F172A] focus:border-[#0755D8] focus:outline-none"
                  >
                    <option value="">Selecciona una franja horaria</option>
                    {data.franjas.map((franja) => (
                      <option
                        key={franja.value}
                        value={franja.value}
                        disabled={!franja.disponible}
                      >
                        {franja.label}{" "}
                        {franja.disponible ? "(Disponible)" : "(No disponible)"}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          ) : null}

          {mensajeError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-[#B91C1C]"
            >
              <AlertCircle
                size={16}
                className="mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <p>{mensajeError}</p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={enviando}
              className="rounded-xl border border-[#CBD5E1] px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-[#F8FAFC]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={
                enviando ||
                isLoading ||
                !data?.hayDisponibilidad ||
                !horaSeleccionada
              }
              className="rounded-xl bg-[#0755D8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0646B3] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {enviando ? "Aplicando prórroga..." : "Confirmar prórroga"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}