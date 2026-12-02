"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Search,
  QrCode,
  ScanLine,
  X,
  Info,
  AlertCircle,
  Loader2,
  Camera,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  buscarReservaSchema,
  type BuscarReservaFormData,
} from "../schemas/entregas.schema";

import type { EstadoBusquedaEntrega } from "../types";

interface EntregasBusquedaProps {
  codigoBuscado: string;
  estadoBusqueda: EstadoBusquedaEntrega;
  cargando: boolean;
  buscarReserva: (codigo: string) => void;
  validarYConsumirQr: (qrData: string) => Promise<void> | void;
  limpiarBusqueda: () => void;
}

export default function EntregasBusqueda({
  codigoBuscado,
  estadoBusqueda,
  cargando,
  buscarReserva,
  validarYConsumirQr,
  limpiarBusqueda,
}: EntregasBusquedaProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BuscarReservaFormData>({
    resolver: zodResolver(buscarReservaSchema),
    defaultValues: {
      codigo: codigoBuscado,
    },
  });

  const [mostrarPanelQr, setMostrarPanelQr] = useState(false);
  const [qrPayload, setQrPayload] = useState("");
  const [camaraActiva, setCamaraActiva] = useState(false);
  const [avisoQr, setAvisoQr] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const intervalRef = useRef<number | null>(null);

  const buscando = cargando || estadoBusqueda === "BUSCANDO";

  const detenerCamara = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCamaraActiva(false);
  };

  useEffect(() => {
    return () => {
      detenerCamara();
    };
  }, []);

  const iniciarCamaraQr = async () => {
    setAvisoQr(null);
    setMostrarPanelQr(true);

    const BarcodeDetectorClass = (
      window as unknown as {
        BarcodeDetector?: new (opts?: { formats?: string[] }) => {
          detect: (
            source: HTMLVideoElement,
          ) => Promise<Array<{ rawValue?: string }>>;
        };
      }
    ).BarcodeDetector;

    if (
      !BarcodeDetectorClass ||
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia
    ) {
      setAvisoQr(
        "La lectura directa por cámara no está disponible en este navegador; pega o ingresa el código QR en el campo superior.",
      );
      return;
    }

    try {
      detenerCamara();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      setCamaraActiva(true);

      window.setTimeout(async () => {
        if (!videoRef.current || !streamRef.current) return;
        videoRef.current.srcObject = streamRef.current;
        await videoRef.current.play();

        const detector = new BarcodeDetectorClass({ formats: ["qr_code"] });

        intervalRef.current = window.setInterval(async () => {
          if (!videoRef.current || !streamRef.current) return;
          try {
            const codigos = await detector.detect(videoRef.current);
            const detectado = codigos[0]?.rawValue?.trim();
            if (detectado) {
              detenerCamara();
              setQrPayload(detectado);
              await validarYConsumirQr(detectado);
            }
          } catch {
            // Ignora frames sin QR detectado
          }
        }, 350);
      }, 100);
    } catch {
      setAvisoQr(
        "No se pudo acceder a la cámara; puedes pegar el contenido del QR para validarlo.",
      );
    }
  };

  async function manejarValidarQrSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAvisoQr(null);
    detenerCamara();
    await validarYConsumirQr(qrPayload);
  }

  function onSubmit(data: BuscarReservaFormData) {
    detenerCamara();
    buscarReserva(data.codigo);
  }

  function manejarLimpiar() {
    detenerCamara();
    setQrPayload("");
    setAvisoQr(null);
    reset({ codigo: "" });
    limpiarBusqueda();
  }

  return (
    <section
      aria-labelledby="buscar-reserva-titulo"
      className="min-w-0 rounded-[22px] border border-[#DCE9F8] bg-white p-4 shadow-[0_3px_12px_rgba(20,40,91,0.04)] sm:p-5"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F1FF] text-[#0755D8]">
          <ScanLine size={23} strokeWidth={1.8} aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <h2
            id="buscar-reserva-titulo"
            className="text-base font-bold text-[#14285B] sm:text-lg"
          >
            Entrega en ventanilla
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-[#64748B] sm:text-sm">
            Identifica la reserva del paciente para consultar la información de
            la entrega o validar su código QR único.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5" noValidate>
        <label
          htmlFor="codigo-reserva"
          className="mb-2 block text-sm font-semibold text-[#14285B]"
        >
          Código de reserva
        </label>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="relative">
              <Search
                size={19}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
              />

              <input
                id="codigo-reserva"
                type="text"
                placeholder="Ej. FS-8K7L"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                disabled={buscando}
                aria-invalid={!!errors.codigo}
                aria-describedby={
                  errors.codigo ? "codigo-reserva-error" : undefined
                }
                {...register("codigo")}
                className={`h-12 w-full rounded-xl border bg-[#F8FAFD] pl-11 pr-4 text-sm font-medium text-[#14285B] outline-none transition-colors placeholder:font-normal placeholder:text-[#94A3B8] focus:border-[#0755D8] focus:ring-2 focus:ring-[#0755D8]/15 disabled:opacity-60 ${
                  errors.codigo ? "border-red-500" : "border-[#DCE4EF]"
                }`}
              />
            </div>

            {errors.codigo && (
              <p
                id="codigo-reserva-error"
                role="alert"
                className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600"
              >
                <AlertCircle size={14} aria-hidden="true" />
                {errors.codigo.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={buscando}
            className="h-12 shrink-0 gap-2 rounded-xl bg-[#0755D8] px-5 font-semibold text-white hover:bg-[#0648B8]"
          >
            {buscando ? (
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
            ) : (
              <Search size={18} aria-hidden="true" />
            )}
            {buscando ? "Buscando..." : "Buscar reserva"}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={manejarLimpiar}
            disabled={buscando}
            className="h-12 shrink-0 gap-2 rounded-xl border-[#DCE4EF] px-4 text-[#475569] hover:bg-[#F1F5F9]"
          >
            <X size={17} aria-hidden="true" />
            Limpiar
          </Button>
        </div>
      </form>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[#E2E8F0]" />
        <span className="text-xs font-medium text-[#64748B]">
          O utiliza el código QR
        </span>
        <div className="h-px flex-1 bg-[#E2E8F0]" />
      </div>

      <div className="rounded-2xl border border-dashed border-[#BFD3EF] bg-[#F5F9FF] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-[#0755D8] shadow-sm">
            <QrCode size={27} strokeWidth={1.7} aria-hidden="true" />
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-[#14285B]">
              Validar código QR de un solo uso
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-[#64748B]">
              Escanea el QR del paciente o pega su contenido para validar y
              registrar la entrega.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            disabled={buscando}
            onClick={() => void iniciarCamaraQr()}
            className="h-10 shrink-0 gap-2 rounded-xl border-[#BFD3EF] bg-white text-[#0755D8] hover:bg-[#E8F1FF]"
          >
            <ScanLine size={17} aria-hidden="true" />
            Escanear QR
          </Button>
        </div>

        {mostrarPanelQr && (
          <form onSubmit={manejarValidarQrSubmit} className="mt-4 space-y-3">
            {camaraActiva && (
              <div className="overflow-hidden rounded-xl border border-[#B9C9DE] bg-black p-2">
                <div className="mb-1.5 flex items-center justify-between text-xs text-white">
                  <span className="inline-flex items-center gap-1.5 font-semibold">
                    <Camera size={14} aria-hidden="true" />
                    Apunta la cámara al código QR...
                  </span>
                  <button
                    type="button"
                    onClick={detenerCamara}
                    className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-bold hover:bg-white/25"
                  >
                    Cerrar cámara
                  </button>
                </div>
                <video
                  ref={videoRef}
                  muted
                  playsInline
                  className="h-44 w-full rounded-lg object-cover"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="qr-payload-input"
                className="mb-1 block text-xs font-semibold text-[#14285B]"
              >
                Contenido del código QR (JSON de FarmaSync)
              </label>
              <input
                id="qr-payload-input"
                type="text"
                value={qrPayload}
                onChange={(e) => setQrPayload(e.target.value)}
                placeholder='{"app":"FarmaSync","codigo":"FS-XXXX","token":"..."}'
                disabled={buscando}
                className="h-10 w-full rounded-xl border border-[#DCE4EF] bg-white px-3 font-mono text-xs text-[#14285B] outline-none focus:border-[#0755D8]"
              />
            </div>

            {avisoQr && (
              <p className="text-xs font-medium text-[#475569]">{avisoQr}</p>
            )}

<div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  detenerCamara();
                  setMostrarPanelQr(false);
                }}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-xl border border-[#DCE4EF] bg-white px-3 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#F1F5F9]"
              >
                Ocultar
              </button>
              <button
                type="submit"
                disabled={buscando || !qrPayload.trim()}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-xl bg-[#0755D8] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0648B8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Validar y entregar QR
              </button>
            </div>
          </form>
        )}
      </div>

      {estadoBusqueda === "NO_ENCONTRADA" && (
        <div
          role="status"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#FDE3B0] bg-[#FFF8E8] p-3"
        >
          <AlertCircle
            size={19}
            className="shrink-0 text-[#A16207]"
            aria-hidden="true"
          />

          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#92400E]">
              Reserva no encontrada
            </p>

            <p className="mt-1 break-all text-xs leading-relaxed text-[#92400E]">
              No encontramos una reserva con el código{" "}
              <strong>{codigoBuscado}</strong>. Verifica el código e inténtalo
              nuevamente.
            </p>
          </div>
        </div>
      )}

      {estadoBusqueda === "ERROR" && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="shrink-0"
            aria-hidden="true"
          />
          No fue posible realizar la búsqueda o validación. Inténtalo
          nuevamente.
        </div>
      )}

      <div className="mt-4 flex items-start gap-2">
        <Info
          size={16}
          className="mt-0.5 shrink-0 text-[#0755D8]"
          aria-hidden="true"
        />

        <p className="text-xs leading-relaxed text-[#64748B]">
          Recuerda verificar la identidad del beneficiario y la orden médica
          antes de confirmar cualquier entrega.
        </p>
      </div>
    </section>
  );
}