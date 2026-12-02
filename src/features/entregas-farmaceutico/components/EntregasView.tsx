"use client";

import { useEntregas } from "../hooks/useEntregas";

import EntregasHeader from "./EntregasHeader";
import EntregasIndicadores from "./EntregasIndicadores";
import EntregasBusqueda from "./EntregasBusqueda";
import EntregaDetalle from "./EntregaDetalle";
import EntregasHistorial from "./EntregasHistorial";

interface EntregasViewProps {
  codigoInicial?: string;
}

export default function EntregasView({
  codigoInicial = "",
}: EntregasViewProps) {
  const {
    cargando,
    confirmandoEntrega,
    errorAccion,
    reservaSeleccionada,
    estadoBusqueda,
    codigoBuscado,
    mensajeEstado,

    verificaciones,
    verificacionesCompletas,
    permiteVerificacion,
    cantidadVerificaciones,

    indicadores,
    historial,
    filtrosHistorial,
    hayFiltrosActivos,

    buscarReserva,
    validarYConsumirQr,
    limpiarBusqueda,
    actualizarVerificacion,
    confirmarEntrega,
    actualizarFiltroHistorial,
    restablecerFiltrosHistorial,
  } = useEntregas(codigoInicial);

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-[1800px] flex-col gap-3 p-3">
      {/* ENCABEZADO DEL MÓDULO */}
      <EntregasHeader />

      {/* INDICADORES */}
      <EntregasIndicadores indicadores={indicadores} />

      {/* FORMULARIO DE BÚSQUEDA */}
      <EntregasBusqueda
        key={codigoInicial}
        codigoBuscado={cargando ? codigoInicial : codigoBuscado}
        estadoBusqueda={estadoBusqueda}
        cargando={cargando}
        buscarReserva={buscarReserva}
        validarYConsumirQr={validarYConsumirQr}
        limpiarBusqueda={limpiarBusqueda}
      />

      {/* DETALLE DE LA RESERVA ENCONTRADA */}
      {reservaSeleccionada && (
        <EntregaDetalle
          key={reservaSeleccionada.id}
          reserva={reservaSeleccionada}
          mensajeEstado={mensajeEstado}
          verificaciones={verificaciones}
          verificacionesCompletas={verificacionesCompletas}
          permiteVerificacion={permiteVerificacion}
          cantidadVerificaciones={cantidadVerificaciones}
          confirmando={confirmandoEntrega}
          errorAccion={errorAccion}
          actualizarVerificacion={actualizarVerificacion}
          onConfirmarEntrega={confirmarEntrega}
        />
      )}

      {/* HISTORIAL DE ENTREGAS */}
      <EntregasHistorial
        historial={historial}
        filtrosHistorial={filtrosHistorial}
        hayFiltrosActivos={hayFiltrosActivos}
        cargando={cargando}
        actualizarFiltroHistorial={actualizarFiltroHistorial}
        restablecerFiltrosHistorial={restablecerFiltrosHistorial}
      />
    </div>
  );
}