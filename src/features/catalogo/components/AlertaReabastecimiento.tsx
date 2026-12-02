"use client";

import { useMemo, useState } from "react";
import { Bell, BellRing, CheckCircle2, Globe, Info, MapPin } from "lucide-react";
import { useActivarAlertaStock } from "../hooks/useActivarAlertaStock";
import { useMisAlertasStock } from "../hooks/useMisAlertasStock";
import type { Medicamento, SedeFarmacia } from "../types";
import { getCatalogoErrorMessage } from "../utils/get-catalogo-error-message";

interface AlertaReabastecimientoProps {
  medicamento: Medicamento;
  sedeActual: SedeFarmacia;
  sinAlternativas?: boolean;
}

type AlcanceAlerta = "sede" | "global";
type EstadoSuscripcion = "idle" | "activada" | "ya_suscrito";

export default function AlertaReabastecimiento({
  medicamento,
  sedeActual,
  sinAlternativas = false,
}: AlertaReabastecimientoProps) {
  const [estadoSedeLocal, setEstadoSedeLocal] =
    useState<EstadoSuscripcion>("idle");
  const [estadoGlobalLocal, setEstadoGlobalLocal] =
    useState<EstadoSuscripcion>("idle");
  const [alcancePendiente, setAlcancePendiente] =
    useState<AlcanceAlerta | null>(null);
  const [avisoInfo, setAvisoInfo] = useState<string | null>(null);
  const [errorAlerta, setErrorAlerta] = useState<string | null>(null);

  const { data: misAlertas = [] } = useMisAlertasStock();
  const activarAlertaMutation = useActivarAlertaStock();

  const sedeIdNum = Number(sedeActual.id);
  const tieneSedeValida = Number.isFinite(sedeIdNum) && sedeIdNum > 0;

  const { suscritoSedeBackend, suscritoGlobalBackend } = useMemo(() => {
    let porSede = false;
    let global = false;

    for (const alerta of misAlertas) {
      if (alerta.medicamentoId !== medicamento.id || alerta.notificado) {
        continue;
      }
      if (alerta.sedeId === null) {
        global = true;
      } else if (tieneSedeValida && alerta.sedeId === sedeIdNum) {
        porSede = true;
      }
    }

    return {
      suscritoSedeBackend: porSede,
      suscritoGlobalBackend: global,
    };
  }, [misAlertas, medicamento.id, sedeIdNum, tieneSedeValida]);

  const estadoSede: EstadoSuscripcion =
    estadoSedeLocal !== "idle"
      ? estadoSedeLocal
      : suscritoSedeBackend
        ? "ya_suscrito"
        : "idle";

  const estadoGlobal: EstadoSuscripcion =
    estadoGlobalLocal !== "idle"
      ? estadoGlobalLocal
      : suscritoGlobalBackend
        ? "ya_suscrito"
        : "idle";

  const activarAlerta = async (alcance: AlcanceAlerta) => {
    if (activarAlertaMutation.isPending) return;
    const estadoActual = alcance === "sede" ? estadoSede : estadoGlobal;
    if (estadoActual !== "idle") return;

    setErrorAlerta(null);
    setAvisoInfo(null);
    setAlcancePendiente(alcance);

    try {
      await activarAlertaMutation.mutateAsync({
        medicamentoId: medicamento.id,
        sedeId: alcance === "sede" && tieneSedeValida ? sedeIdNum : undefined,
      });

      if (alcance === "sede") {
        setEstadoSedeLocal("activada");
      } else {
        setEstadoGlobalLocal("activada");
      }
    } catch (error) {
      const mensaje = getCatalogoErrorMessage(
        error,
        "No se pudo activar la alerta de reabastecimiento.",
      );

      if (mensaje.toLowerCase().includes("ya tienes una alerta activa")) {
        if (alcance === "sede") {
          setEstadoSedeLocal("ya_suscrito");
        } else {
          setEstadoGlobalLocal("ya_suscrito");
        }
        setAvisoInfo(
          alcance === "sede"
            ? `Ya estabas suscrito a la alerta en ${sedeActual.nombre}. Te avisaremos cuando haya stock.`
            : "Ya estabas suscrito a la alerta en cualquier sede. Te avisaremos cuando haya stock.",
        );
      } else {
        setErrorAlerta(mensaje);
      }
    } finally {
      setAlcancePendiente(null);
    }
  };

  const todoResuelto = sinAlternativas
    ? estadoSede !== "idle" && estadoGlobal !== "idle"
    : estadoSede !== "idle";

  const renderBadgeEstado = (
    estado: Exclude<EstadoSuscripcion, "idle">,
    textoActivada: string,
    textoYaSuscrito: string,
  ) => {
    if (estado === "activada") {
      return (
        <div
          role="status"
          className="
            flex flex-1 items-center justify-center gap-2
            rounded-[12px] border border-[#BCE8CE]
            bg-[#E7F8EF] px-4 py-3
            text-center text-[12px] font-bold text-[#16834A]
          "
        >
          <CheckCircle2 size={17} />
          {textoActivada}
        </div>
      );
    }

    return (
      <div
        role="status"
        className="
          flex flex-1 items-center justify-center gap-2
          rounded-[12px] border border-[#BFDBFE]
          bg-[#EFF6FF] px-4 py-3
          text-center text-[12px] font-bold text-[#1D4ED8]
        "
      >
        <Info size={16} />
        {textoYaSuscrito}
      </div>
    );
  };

  return (
    <section
      className="
        rounded-[20px] border border-[#DCE8F7]
        bg-gradient-to-br from-[#F5F9FF] to-[#EAF3FF]
        p-4
      "
    >
      <div className="flex items-start gap-3">
        <div
          className="
            flex h-11 w-11 shrink-0 items-center
            justify-center rounded-[14px]
            bg-white text-[#0755D8]
            shadow-sm
          "
        >
          {todoResuelto ? (
            <CheckCircle2 size={22} />
          ) : (
            <BellRing size={22} />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] font-extrabold text-[#14285B]">
            {todoResuelto
              ? "Alertas configuradas"
              : `¿Quieres saber cuándo vuelva a haber stock en ${sedeActual.nombre}?`}
          </h3>

          <p className="mt-1.5 text-[12px] leading-relaxed text-[#62748E]">
            <strong>
              {medicamento.nombreGenerico} {medicamento.concentracion}
            </strong>{" "}
            está agotado en <strong>{sedeActual.nombre}</strong>
            {sinAlternativas
              ? " y no tiene disponibilidad en otras sedes. Elige dónde deseas recibir el aviso:"
              : ". Activa una alerta para recibir aviso cuando vuelva a tener stock en esta sede."}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        {estadoSede !== "idle" ? (
          renderBadgeEstado(
            estadoSede,
            `Alerta activa en ${sedeActual.nombre}`,
            `Ya suscrito en ${sedeActual.nombre}`,
          )
        ) : (
          <button
            type="button"
            onClick={() => void activarAlerta("sede")}
            disabled={activarAlertaMutation.isPending}
            className="
              flex flex-1 cursor-pointer items-center justify-center
              gap-2 rounded-[12px]
              bg-[#0755D8] px-4 py-3
              text-[12px] font-bold text-white
              transition-colors
              hover:bg-[#0647B6]
              focus-visible:outline-2
              focus-visible:outline-offset-2
              focus-visible:outline-[#0755D8]
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            <MapPin size={16} />
            {activarAlertaMutation.isPending && alcancePendiente === "sede"
              ? "Activando..."
              : `Notificarme cuando haya stock en ${sedeActual.nombre}`}
          </button>
        )}

        {sinAlternativas &&
          (estadoGlobal !== "idle" ? (
            renderBadgeEstado(
              estadoGlobal,
              "Alerta activa en cualquier sede",
              "Ya suscrito en cualquier sede",
            )
          ) : (
            <button
              type="button"
              onClick={() => void activarAlerta("global")}
              disabled={activarAlertaMutation.isPending}
              className="
                flex flex-1 cursor-pointer items-center justify-center
                gap-2 rounded-[12px]
                border-2 border-[#0755D8] bg-white px-4 py-3
                text-[12px] font-bold text-[#0755D8]
                transition-colors
                hover:bg-[#EBF4FF]
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-[#0755D8]
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {activarAlertaMutation.isPending &&
              alcancePendiente === "global" ? (
                "Activando..."
              ) : (
                <>
                  <Globe size={16} />
                  <Bell size={16} />
                  Notificarme cuando haya stock en todas
                </>
              )}
            </button>
          ))}
      </div>

      {avisoInfo && (
        <div
          role="status"
          className="mt-2.5 flex items-center gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2 text-[12px] font-medium text-[#1D4ED8]"
        >
          <Info size={15} className="shrink-0" />
          <span>{avisoInfo}</span>
        </div>
      )}

      {errorAlerta && (
        <p
          role="alert"
          className="mt-2.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700"
        >
          {errorAlerta}
        </p>
      )}
    </section>
  );
}