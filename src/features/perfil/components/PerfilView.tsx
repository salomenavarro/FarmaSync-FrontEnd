"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MailCheck } from "lucide-react";

import { apiClient } from "@/lib/api";
import PerfilHeader from "./PerfilHeader";
import PerfilTabs from "./PerfilTabs";
import DatosPersonalesView from "./DatosPersonalesView";
import EditarPerfilForm from "./EditarPerfilForm";
import SeguridadView from "./SeguridadView";
import CambiarPasswordForm from "./CambiarPasswordForm";

import type { PerfilPaciente, SeccionPerfil } from "../types";
import type { PerfilFormValues } from "../schemas/perfil.schema";

interface PerfilViewProps {
  perfil: PerfilPaciente;
  seccionInicial?: SeccionPerfil;
}

interface PerfilApiData {
  id: number;
  nombreCompleto: string;
  numeroDocumento: string;
  correo: string;
  telefono: string | null;
  tieneVerificacionPendiente: boolean;
  perfilCompletoParaReservar: boolean;
  camposFaltantes: string[];
}

export default function PerfilView({
  perfil,
  seccionInicial = "datos-personales",
}: PerfilViewProps) {
  const queryClient = useQueryClient();
  const [seccionActiva, setSeccionActiva] =
    useState<SeccionPerfil>(seccionInicial);
  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [cambiandoPassword, setCambiandoPassword] = useState(false);
  const [mensajeVerificacion, setMensajeVerificacion] = useState<string | null>(
    null,
  );

  const { data: perfilActual } = useQuery<PerfilApiData>({
    queryKey: ["users", "me"],
    queryFn: async () => {
      const res = await apiClient.get<PerfilApiData>("/users/me");
      return res.data;
    },
  });

  const datosMostrados: PerfilPaciente = {
    id: perfilActual?.id ?? perfil.id,
    nombreCompleto: perfilActual?.nombreCompleto ?? perfil.nombreCompleto,
    numeroDocumento: perfilActual?.numeroDocumento ?? perfil.numeroDocumento,
    correo: perfilActual?.correo ?? perfil.correo,
  };

  function cambiarSeccion(seccion: SeccionPerfil) {
    if (seccion === seccionActiva) return;
    setSeccionActiva(seccion);
    setEditandoPerfil(false);
    setCambiandoPassword(false);
  }

  async function handleGuardarPerfil(data: PerfilFormValues) {
    const res = await apiClient.patch<{ message: string }>("/users/me", data);
    setMensajeVerificacion(
      res.data?.message ||
        "Te enviamos un enlace de verificación a tu correo electrónico.",
    );
    setEditandoPerfil(false);
    await queryClient.invalidateQueries({ queryKey: ["users", "me"] });
  }

  return (
    <div className="mx-auto min-h-full min-w-0 w-full max-w-[1800px] bg-[#F5F9FF] p-3">
      <div className="mx-auto w-full max-w-[1800px] space-y-3">

        {/* Encabezado del módulo */}
        <PerfilHeader />

        <PerfilTabs
          seccionActiva={seccionActiva}
          onChange={cambiarSeccion}
        />

        {(mensajeVerificacion || perfilActual?.tieneVerificacionPendiente) && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-[20px] border border-emerald-300 bg-emerald-50 p-4 text-emerald-900 shadow-sm"
          >
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div className="text-xs leading-relaxed sm:text-sm">
              <p className="font-bold">Verificación pendiente por correo electrónico</p>
              <p className="mt-0.5">
                {mensajeVerificacion ??
                  "Tienes cambios pendientes por confirmar. Revisa tu bandeja de entrada (o spam) y haz clic en el enlace de verificación para aplicarlos."}
              </p>
            </div>
          </div>
        )}

        {seccionActiva === "datos-personales" && (
          <>
            {editandoPerfil ? (
              <EditarPerfilForm
                perfil={datosMostrados}
                telefono={perfilActual?.telefono ?? ""}
                onCancelar={() => setEditandoPerfil(false)}
                onGuardar={handleGuardarPerfil}
              />
            ) : (
              <DatosPersonalesView
                perfil={datosMostrados}
                telefono={perfilActual?.telefono}
                perfilCompleto={perfilActual?.perfilCompletoParaReservar ?? true}
                camposFaltantes={perfilActual?.camposFaltantes ?? []}
                onEditar={() => setEditandoPerfil(true)}
              />
            )}
          </>
        )}

        {seccionActiva === "seguridad" && (
          <>
            {cambiandoPassword ? (
              <CambiarPasswordForm
                onCancelar={() => setCambiandoPassword(false)}
              />
            ) : (
              <SeguridadView
                onCambiarPassword={() => setCambiandoPassword(true)}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}