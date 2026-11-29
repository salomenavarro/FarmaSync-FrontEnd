"use client";

import { useMutation } from "@tanstack/react-query";

import { exportarReporteEps } from "../services/administrador.service";

import type {
  FiltroReporteEps,
  FormatoReporte,
} from "../types";

// =========================================================
// TIPOS
// =========================================================

interface ExportarReporteParams {
  formato: FormatoReporte;
  filtros?: FiltroReporteEps;
}

// =========================================================
// DESCARGAR ARCHIVO EN EL NAVEGADOR
// =========================================================

function descargarArchivo(
  archivo: Blob,
  formato: FormatoReporte
): void {
  const extension = formato === "excel" ? "xlsx" : "pdf";

  const nombreArchivo = `reporte-eps-farmasync.${extension}`;

  const url = URL.createObjectURL(archivo);

  const enlace = document.createElement("a");

  enlace.href = url;
  enlace.download = nombreArchivo;

  try {
    document.body.appendChild(enlace);
    enlace.click();
  } finally {
    enlace.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }
}

// =========================================================
// HOOK DE EXPORTACIÓN DE REPORTES
// =========================================================

export function useExportarReporte() {
  return useMutation({
    mutationFn: async ({
      formato,
      filtros,
    }: ExportarReporteParams) => {

      const archivo = await exportarReporteEps(
        formato,
        filtros
      );

      if (archivo.size === 0) {
        throw new Error(
          "El archivo generado está vacío."
        );
      }

      const tipoEsperado =
        formato === "excel"
          ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          : "application/pdf";

      if (archivo.type.split(";")[0] !== tipoEsperado) {
        throw new Error(
          "El servidor no devolvió el formato de archivo esperado."
        );
      }

      descargarArchivo(archivo, formato);
    },

    retry: false,
  });
}