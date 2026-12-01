"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Barcode,
  CheckCircle2,
  PackagePlus,
} from "lucide-react";

import { apiClient } from "@/lib/api";
import { Button } from "@/components/ui/button";

interface InventarioIngresoFormProps {
  sedeId?: number;
  sedeDisponible?: boolean;
  onIngresoExitoso?: () => Promise<void> | void;
}

interface IngresoEanResponse {
  message?: string;
  medicamento?: {
    id: number;
    nombreGenerico?: string;
    nombre?: string;
    codigoEan?: string | null;
  };
  stockActual?: number;
  cantidad?: number;
}

function extraerMensajeError(err: unknown, fallback: string): string {
  const status = (err as { response?: { status?: number } })?.response?.status;
  if (status === 404) {
    return "No se encontró ningún medicamento registrado con ese código EAN-13.";
  }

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

export default function InventarioIngresoForm({
  sedeId,
  sedeDisponible = true,
  onIngresoExitoso,
}: InventarioIngresoFormProps) {
  const [codigoEan, setCodigoEan] = useState("");
  const [cantidad, setCantidad] = useState<string>("1");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const bloqueadoPorSede = sedeDisponible === false;

  async function manejarSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setExito(null);

    if (bloqueadoPorSede) {
      setError("No hay una sede asignada activa para registrar el ingreso.");
      return;
    }

    const codigoLimpio = codigoEan.replace(/\s+/g, "").trim();
    const cantidadNum = Number(cantidad);

    if (!codigoLimpio) {
      setError("Ingresa o escanea el código de barras EAN-13.");
      return;
    }

    if (!Number.isInteger(cantidadNum) || cantidadNum <= 0) {
      setError("La cantidad a ingresar debe ser un número entero mayor a 0.");
      return;
    }

    setEnviando(true);
    try {
      const payload: {
        codigo: string;
        cantidad: number;
        sedeId?: number;
      } = {
        codigo: codigoLimpio,
        cantidad: cantidadNum,
      };

      if (typeof sedeId === "number" && sedeId > 0) {
        payload.sedeId = sedeId;
      }

      const { data } = await apiClient.post<IngresoEanResponse>(
        "/medicines/lotes/ean",
        payload,
      );

      const nombreMed =
        data?.medicamento?.nombreGenerico ??
        data?.medicamento?.nombre ??
        codigoLimpio;
      const stockTexto =
        typeof data?.stockActual === "number"
          ? ` Stock actual en sede: ${data.stockActual}.`
          : "";

      setExito(
        data?.message ??
          `Ingreso registrado para ${nombreMed} (+${cantidadNum} und).${stockTexto}`,
      );
      setCodigoEan("");
      setCantidad("1");

      if (onIngresoExitoso) {
        await onIngresoExitoso();
      }
    } catch (err: unknown) {
      setError(
        extraerMensajeError(
          err,
          "No fue posible registrar el ingreso del lote por EAN-13.",
        ),
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form
      onSubmit={(e) => void manejarSubmit(e)}
      className="@container rounded-2xl border border-[#DCE9F8] bg-white p-4 shadow-[0_3px_12px_rgba(20,40,91,0.04)] sm:p-5"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F1FF] text-[#0755D8]">
          <Barcode size={20} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[#14285B] sm:text-base">
            Ingreso de lote por código{" "}
            <span className="whitespace-nowrap">EAN-13</span>
          </h2>
          <p className="text-xs text-[#64748B]">
            Escanea o escribe el código de barras y la cantidad recibida en la
            sede.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {exito && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800"
        >
          <CheckCircle2
            size={17}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <span>{exito}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @md:items-end">
        <div className="min-w-0">
          <label
            htmlFor="codigo-ean-13"
            className="block text-xs font-semibold text-[#14285B]"
          >
            Código de barras (EAN-13)
          </label>
          <input
            id="codigo-ean-13"
            type="text"
            inputMode="numeric"
            value={codigoEan}
            onChange={(e) => setCodigoEan(e.target.value)}
            placeholder="Ej. 7702001001234"
            disabled={enviando || bloqueadoPorSede}
            className="mt-1.5 h-11 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 text-sm text-[#14285B] focus:border-[#0755D8] focus:bg-white focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="min-w-0">
          <label
            htmlFor="cantidad-ingreso-ean"
            className="block text-xs font-semibold text-[#14285B]"
          >
            Cantidad
          </label>
          <input
            id="cantidad-ingreso-ean"
            type="number"
            min={1}
            step={1}
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
            disabled={enviando || bloqueadoPorSede}
            className="mt-1.5 h-11 w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 text-sm text-[#14285B] focus:border-[#0755D8] focus:bg-white focus:outline-none disabled:opacity-60"
          />
        </div>

        <Button
          type="submit"
          disabled={enviando || bloqueadoPorSede}
          className="h-11 gap-2 rounded-xl bg-[#0755D8] px-5 text-xs font-semibold text-white hover:bg-[#0647B5] disabled:cursor-not-allowed disabled:opacity-50 @md:col-span-2"
        >
          <PackagePlus size={17} aria-hidden="true" />
          {enviando ? "Registrando..." : "Registrar ingreso"}
        </Button>
      </div>
    </form>
  );
}