"use client";

import { useRef, useState } from "react";

import {
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  X,
} from "lucide-react";

import FarmaceuticosStats from "./FarmaceuticosStats";
import FarmaceuticosTable from "./FarmaceuticosTable";
import FarmaceuticoModal from "./FarmaceuticoModal";

import { useAdminDashboard } from "../hooks/useAdminDashboard";

import {
  useFarmaceuticos,
  useGuardarFarmaceutico,
  useCambiarEstadoFarmaceutico,
} from "../hooks/useEmpleadosAdmin";

import { getAdminErrorMessage } from "../utils/get-admin-error-message";

import type {
  Farmaceutico,
  FarmaceuticoFormData,
} from "../types";

// =========================================================
// VISTA PRINCIPAL DE FARMACÉUTICOS
// =========================================================

export default function FarmaceuticosView() {

  // =======================================================
  // ESTADOS LOCALES
  // =======================================================

  const [modalAbierto, setModalAbierto] = useState(false);

  const [farmaceuticoSeleccionado, setFarmaceuticoSeleccionado] =
    useState<Farmaceutico | null>(null);

  const [mensaje, setMensaje] = useState("");
  const [errorAccion, setErrorAccion] = useState("");

  const accionEnCurso = useRef(false);

  // =======================================================
  // CONSULTAS Y MUTACIONES
  // =======================================================

  const empleadosQuery = useFarmaceuticos();
  const dashboardQuery = useAdminDashboard();

  const guardarMutation = useGuardarFarmaceutico();
  const cambiarEstadoMutation = useCambiarEstadoFarmaceutico();

  const farmaceuticos = empleadosQuery.data ?? [];
  const sedes = dashboardQuery.data?.sedes ?? [];

  // =======================================================
  // ABRIR FORMULARIO DE REGISTRO
  // =======================================================

  function abrirCrear() {
    if (accionEnCurso.current) return;

    setFarmaceuticoSeleccionado(null);
    setMensaje("");
    setErrorAccion("");
    setModalAbierto(true);
  }

  // =======================================================
  // ABRIR FORMULARIO DE EDICIÓN
  // =======================================================

  function abrirEditar(farmaceutico: Farmaceutico) {
    if (accionEnCurso.current) return;

    setFarmaceuticoSeleccionado(farmaceutico);
    setMensaje("");
    setErrorAccion("");
    setModalAbierto(true);
  }

  // =======================================================
  // CERRAR FORMULARIO
  // =======================================================

  function cerrarModal() {
    if (accionEnCurso.current) return;

    setModalAbierto(false);
    setFarmaceuticoSeleccionado(null);
    setErrorAccion("");
  }

  // =======================================================
  // GUARDAR FARMACÉUTICO
  // =======================================================

  async function guardarFarmaceutico(
    datos: FarmaceuticoFormData
  ) {
    if (accionEnCurso.current) return;

    accionEnCurso.current = true;

    setMensaje("");
    setErrorAccion("");

    try {
      await guardarMutation.mutateAsync({
        id: farmaceuticoSeleccionado?.id,
        datos,
      });

      setMensaje(
        farmaceuticoSeleccionado
          ? "La información del farmacéutico se actualizó correctamente."
          : "El farmacéutico se registró correctamente."
      );

      setModalAbierto(false);
      setFarmaceuticoSeleccionado(null);

    } catch (error) {

      setErrorAccion(
        getAdminErrorMessage(error)
      );

    } finally {

      accionEnCurso.current = false;

    }
  }

  // =======================================================
  // ACTIVAR O DESACTIVAR FARMACÉUTICO
  // =======================================================

  async function cambiarEstado(
    farmaceutico: Farmaceutico
  ) {
    if (accionEnCurso.current) return;

    const estaActivo =
      farmaceutico.estado === "ACTIVO";

    const accion =
      estaActivo ? "desactivar" : "activar";

    const nombreCompleto =
      `${farmaceutico.nombres} ${farmaceutico.apellidos}`;

    const confirmado = window.confirm(
      `¿Estás seguro de que deseas ${accion} la cuenta de ${nombreCompleto}?`
    );

    if (!confirmado) return;

    accionEnCurso.current = true;

    setMensaje("");
    setErrorAccion("");

    try {
      await cambiarEstadoMutation.mutateAsync(
        farmaceutico.id
      );

      setMensaje(
        estaActivo
          ? "La cuenta del farmacéutico se desactivó correctamente."
          : "La cuenta del farmacéutico se activó correctamente."
      );

    } catch (error) {

      setErrorAccion(
        getAdminErrorMessage(error)
      );

    } finally {

      accionEnCurso.current = false;

    }
  }

  // =======================================================
  // ESTADO DE CARGA
  // =======================================================

  if (
    empleadosQuery.isLoading ||
    dashboardQuery.isLoading
  ) {
    return (
      <div
        role="status"
        aria-label="Cargando farmacéuticos"
        className="space-y-4"
      >

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="
                h-32 animate-pulse
                rounded-[20px]
                border border-[#E3EBF5]
                bg-white
              "
            />
          ))}

        </div>

        <div
          className="
            h-80 animate-pulse
            rounded-[20px]
            border border-[#E3EBF5]
            bg-white
          "
        />

      </div>
    );
  }

  // =======================================================
  // ERROR AL CONSULTAR LA INFORMACIÓN
  // =======================================================

  if (
    empleadosQuery.isError ||
    dashboardQuery.isError
  ) {
    const mensajeError = getAdminErrorMessage(
      empleadosQuery.error ?? dashboardQuery.error,
      "No pudimos cargar la información de los farmacéuticos."
    );

    return (
      <section
        role="alert"
        className="
          rounded-[20px]
          border border-[#FECACA]
          bg-[#FFF5F5]
          p-8 text-center
        "
      >

        <AlertCircle
          size={36}
          className="mx-auto text-[#DC2626]"
          aria-hidden="true"
        />

        <h2 className="mt-3 text-base font-bold text-[#14285B]">
          Error al cargar los farmacéuticos
        </h2>

        <p className="mt-2 text-sm text-[#64748B]">
          {mensajeError}
        </p>

        <button
          type="button"
          onClick={() => {
            empleadosQuery.refetch();
            dashboardQuery.refetch();
          }}
          className="
            mt-5 inline-flex cursor-pointer
            items-center gap-2
            rounded-xl bg-[#0755D8]
            px-4 py-2.5
            text-sm font-semibold text-white
            hover:bg-[#0647B8]
          "
        >
          <RefreshCw size={16} aria-hidden="true" />
          Reintentar
        </button>

      </section>
    );
  }

  // =======================================================
  // CONTENIDO PRINCIPAL
  // =======================================================

  return (
    <div className="space-y-4">

      {/* INDICADORES */}

      <FarmaceuticosStats
        farmaceuticos={farmaceuticos}
      />

      {/* MENSAJE DE ÉXITO */}

      {mensaje && (
        <div
          role="status"
          className="
            flex items-center gap-3
            rounded-xl border border-[#BBF7D0]
            bg-[#F0FDF4] px-4 py-3
          "
        >

          <CheckCircle2
            size={21}
            aria-hidden="true"
            className="shrink-0 text-[#059669]"
          />

          <p className="flex-1 text-sm font-medium text-[#047857]">
            {mensaje}
          </p>

          <button
            type="button"
            onClick={() => setMensaje("")}
            aria-label="Cerrar mensaje"
            className="
              cursor-pointer rounded-lg
              p-1.5 text-[#047857]
              hover:bg-[#DCFCE7]
            "
          >
            <X size={18} aria-hidden="true" />
          </button>

        </div>
      )}

      {/* MENSAJE DE ERROR */}

      {errorAccion && !modalAbierto && (
        <div
          role="alert"
          className="
            flex items-center gap-3
            rounded-xl border border-[#FECACA]
            bg-[#FFF5F5] px-4 py-3
          "
        >

          <AlertCircle
            size={21}
            aria-hidden="true"
            className="shrink-0 text-[#DC2626]"
          />

          <p className="flex-1 text-sm font-medium text-[#B91C1C]">
            {errorAccion}
          </p>

          <button
            type="button"
            onClick={() => setErrorAccion("")}
            aria-label="Cerrar error"
            className="
              cursor-pointer rounded-lg
              p-1.5 text-[#B91C1C]
              hover:bg-[#FEE2E2]
            "
          >
            <X size={18} aria-hidden="true" />
          </button>

        </div>
      )}

      {/* ESTADO DE ACTUALIZACIÓN */}

      {!modalAbierto &&
        (guardarMutation.isPending ||
          cambiarEstadoMutation.isPending) && (
          <div
            role="status"
            className="
              flex items-center gap-3
              rounded-xl border border-[#D6E6FF]
              bg-[#F0F6FF] px-4 py-3
            "
          >

            <RefreshCw
              size={18}
              aria-hidden="true"
              className="animate-spin text-[#0755D8]"
            />

            <p className="text-sm font-medium text-[#355784]">
              Actualizando información...
            </p>

          </div>
        )}

      {/* TABLA DE FARMACÉUTICOS */}

      <FarmaceuticosTable
        farmaceuticos={farmaceuticos}
        sedes={sedes}
        onCrear={abrirCrear}
        onEditar={abrirEditar}
        onCambiarEstado={cambiarEstado}
        vistaCompleta
      />

      {/* MODAL DE REGISTRO Y EDICIÓN */}

      {modalAbierto && (
        <FarmaceuticoModal
          key={farmaceuticoSeleccionado?.id ?? "nuevo"}
          farmaceutico={farmaceuticoSeleccionado}
          farmaceuticos={farmaceuticos}
          sedes={sedes}
          onCerrar={cerrarModal}
          onGuardar={guardarFarmaceutico}
          guardando={guardarMutation.isPending}
          errorServidor={errorAccion}
        />
      )}

    </div>
  );
}