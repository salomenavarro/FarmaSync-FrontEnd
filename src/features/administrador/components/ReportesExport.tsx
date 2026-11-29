"use client";

import { useRef, useState } from "react";

import {
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";

import { useExportarReporte } from "../hooks/useExportarReporte";

import { getAdminErrorMessage } from "../utils/get-admin-error-message";

import type {
  FiltroReporteEps,
  FormatoReporte,
} from "../types";

// =========================================================
// TIPOS
// =========================================================

interface ReportesExportProps {
  filtros: FiltroReporteEps;
  deshabilitado?: boolean;
}

// =========================================================
// CONFIGURACIÓN DE FORMATOS
// =========================================================

const formatos = [
  {
    formato: "excel",
    titulo: "Reporte Excel",
    extension: ".xlsx",
    descripcion:
      "Consulta, organiza y analiza los datos en hojas de cálculo.",
    icono: FileSpreadsheet,
    fondo: "bg-[#F4FBF7]",
    borde: "border-[#D4EBDD]",
    fondoIcono: "bg-[#DCF5E7]",
    colorIcono: "text-[#059669]",
    boton: "bg-[#059669] hover:bg-[#047857]",
    textoBoton: "Descargar Excel",
  },
  {
    formato: "pdf",
    titulo: "Reporte PDF",
    extension: ".pdf",
    descripcion:
      "Obtén un documento listo para presentar, compartir o imprimir.",
    icono: FileText,
    fondo: "bg-[#FFF7F7]",
    borde: "border-[#F3DDDD]",
    fondoIcono: "bg-[#FEE2E2]",
    colorIcono: "text-[#DC2626]",
    boton: "bg-[#DC2626] hover:bg-[#B91C1C]",
    textoBoton: "Descargar PDF",
  },
] as const;

// =========================================================
// COMPONENTE DE EXPORTACIÓN
// =========================================================

export default function ReportesExport({
  filtros,
  deshabilitado = false,
}: ReportesExportProps) {

  const exportarMutation = useExportarReporte();

  const exportacionEnCurso = useRef(false);

  const [formatoActivo, setFormatoActivo] =
    useState<FormatoReporte | null>(null);

  const [mensaje, setMensaje] = useState("");

  const [error, setError] = useState("");

  const bloqueado =
    deshabilitado || exportarMutation.isPending;

  // =======================================================
  // EXPORTAR REPORTE
  // =======================================================

  async function manejarExportacion(
    formato: FormatoReporte
  ) {
    if (bloqueado || exportacionEnCurso.current) {
      return;
    }

    exportacionEnCurso.current = true;

    setFormatoActivo(formato);
    setMensaje("");
    setError("");

    try {

      await exportarMutation.mutateAsync({
        formato,
        filtros,
      });

      setMensaje(
        `La descarga del reporte ${
          formato === "excel" ? "Excel" : "PDF"
        } se ha iniciado correctamente.`
      );

    } catch (errorExportacion) {

      setError(
        getAdminErrorMessage(
          errorExportacion,
          "No pudimos generar el reporte. Inténtalo nuevamente."
        )
      );

    } finally {

      exportacionEnCurso.current = false;

      setFormatoActivo(null);

    }
  }

  return (
    <section
      aria-label="Exportar reportes"
      aria-busy={exportarMutation.isPending}
      className="
        rounded-[20px]
        border border-[#E3EBF5]
        bg-white p-4 sm:p-5
        shadow-[0_4px_16px_rgba(15,42,117,0.04)]
      "
    >

      {/* ENCABEZADO */}

      <div className="mb-5 flex items-center gap-3">

        <div
          className="
            flex h-12 w-12 shrink-0
            items-center justify-center
            rounded-xl bg-[#E8F1FF]
            text-[#0755D8]
          "
        >
          <Download
            size={23}
            aria-hidden="true"
          />
        </div>

        <div>
          <h2 className="text-lg font-bold text-[#14285B]">
            Exportar reportes
          </h2>

          <p className="mt-1 text-sm text-[#64748B]">
            Descarga la información según los filtros aplicados.
          </p>
        </div>

      </div>

      {/* FORMATOS DISPONIBLES */}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

        {formatos.map((item) => {

          const Icon = item.icono;

          const descargando =
            exportarMutation.isPending &&
            formatoActivo === item.formato;

          return (
            <article
              key={item.formato}
              className={`
                flex min-w-0 flex-col
                rounded-2xl border p-4 sm:p-5
                ${item.fondo}
                ${item.borde}
              `}
            >

              {/* ICONO Y TÍTULO */}

              <div className="flex items-center gap-3">

                <div
                  className={`
                    flex h-14 w-14 shrink-0
                    items-center justify-center
                    rounded-xl
                    ${item.fondoIcono}
                    ${item.colorIcono}
                  `}
                >
                  <Icon
                    size={28}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0">

                  <h3 className="font-bold text-[#14285B]">
                    {item.titulo}
                  </h3>

                  <p className="mt-1 text-xs text-[#64748B]">
                    Formato {item.extension}
                  </p>

                </div>

              </div>

              {/* DESCRIPCIÓN */}

              <p
                className="
                  mb-4 mt-4 flex-1
                  text-sm leading-relaxed
                  text-[#526582]
                "
              >
                {item.descripcion}
              </p>

              {/* BOTÓN DE DESCARGA */}

              <button
                type="button"
                disabled={bloqueado}
                onClick={() =>
                  manejarExportacion(item.formato)
                }
                className={`
                  inline-flex min-h-11 w-full
                  items-center justify-center gap-2
                  rounded-xl px-4 py-2.5
                  text-sm font-semibold text-white
                  shadow-sm transition
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                  focus-visible:outline-2
                  focus-visible:outline-offset-2
                  focus-visible:outline-[#0755D8]
                  ${item.boton}
                `}
              >

                {descargando ? (
                  <Loader2
                    size={18}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Download
                    size={18}
                    aria-hidden="true"
                  />
                )}

                {descargando
                  ? "Generando reporte..."
                  : item.textoBoton}

              </button>

            </article>
          );
        })}

      </div>

      {/* MENSAJE DE ÉXITO */}

      {mensaje && (
        <div
          role="status"
          className="
            mt-4 flex items-start gap-3
            rounded-xl border border-green-200
            bg-green-50 p-3
            text-sm text-green-700
          "
        >

          <CheckCircle2
            size={20}
            className="shrink-0"
            aria-hidden="true"
          />

          <p className="flex-1">
            {mensaje}
          </p>

          <button
            type="button"
            onClick={() => setMensaje("")}
            aria-label="Cerrar mensaje de confirmación"
            className="shrink-0 rounded-md p-1 hover:bg-green-100"
          >
            <X size={16} aria-hidden="true" />
          </button>

        </div>
      )}

      {/* MENSAJE DE ERROR */}

      {error && (
        <div
          role="alert"
          className="
            mt-4 flex items-start gap-3
            rounded-xl border border-red-200
            bg-red-50 p-3
            text-sm text-red-700
          "
        >

          <AlertCircle
            size={20}
            className="shrink-0"
            aria-hidden="true"
          />

          <p className="flex-1">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Cerrar mensaje de error"
            className="shrink-0 rounded-md p-1 hover:bg-red-100"
          >
            <X size={16} aria-hidden="true" />
          </button>

        </div>
      )}

      {/* INFORMACIÓN ADICIONAL */}

      <div
        className="
          mt-5 flex items-start gap-2
          border-t border-[#E3EBF5] pt-4
        "
      >

        <Info
          size={16}
          className="mt-0.5 shrink-0 text-[#64748B]"
          aria-hidden="true"
        />

        <p className="text-xs leading-relaxed text-[#64748B]">
          Los archivos se generan con la información
          disponible en el servidor y los filtros
          aplicados al reporte.
        </p>

      </div>

    </section>
  );
}