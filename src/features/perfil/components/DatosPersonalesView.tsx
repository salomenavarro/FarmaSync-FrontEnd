"use client";

import {
  UserRound,
  ContactRound,
  Mail,
  Phone,
  Pencil,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

import type { PerfilPaciente } from "../types";

interface DatosPersonalesViewProps {
  perfil: PerfilPaciente;
  telefono?: string | null;
  perfilCompleto?: boolean;
  camposFaltantes?: string[];
  onEditar: () => void;
}

export default function DatosPersonalesView({
  perfil,
  telefono,
  perfilCompleto = true,
  camposFaltantes = [],
  onEditar,
}: DatosPersonalesViewProps) {
  const iniciales = perfil.nombreCompleto
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((nombre) => nombre.charAt(0).toUpperCase())
    .join("");

  const esDocProvisional =
    !perfil.numeroDocumento || perfil.numeroDocumento.startsWith("GOO-");

  const documentoTexto = esDocProvisional
    ? "Sin registrar (requerido para reservar)"
    : perfil.numeroDocumento;

  const campos = [
    {
      label: "Nombre completo",
      valor: perfil.nombreCompleto,
      icon: UserRound,
    },
    {
      label: "Documento de identidad",
      valor: documentoTexto,
      icon: ContactRound,
    },
    {
      label: "Correo electrónico",
      valor: perfil.correo,
      icon: Mail,
    },
    {
      label: "Teléfono",
      valor: telefono?.trim() ? telefono : "No registrado (requerido)",
      icon: Phone,
    },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      {!perfilCompleto && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-amber-300 bg-amber-50 p-4 text-amber-900 shadow-sm"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <h3 className="text-sm font-bold">
                Completa tus datos obligatorios para pedir medicamentos
              </h3>
              <p className="mt-0.5 text-xs text-amber-800">
                Faltan por completar o verificar:{" "}
                <strong>
                  {camposFaltantes.length > 0
                    ? camposFaltantes.join(", ")
                    : "Documento de identidad y teléfono"}
                </strong>
                .
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onEditar}
            className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-amber-700"
          >
            Completar ahora
          </button>
        </div>
      )}

      <section className="rounded-[20px] border border-[#DCE4EF] bg-white p-4 shadow-sm sm:px-5 sm:py-3.5">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-[#F5F9FF] bg-[#EAF2FF] text-xl font-extrabold text-[#0755D8] sm:h-16 sm:w-16 sm:text-2xl">
            {iniciales || <UserRound size={26} />}
          </div>

          <div className="min-w-0">
            <h2 className="break-words text-lg font-bold leading-tight text-[#14285B] sm:text-xl">
              {perfil.nombreCompleto}
            </h2>
            <p className="mt-0.5 text-sm text-[#64748B]">
              Paciente de FarmaSync
            </p>
            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#EAF2FF] px-2.5 py-0.5 text-xs font-medium text-[#0755D8]">
              <UserRound size={13} aria-hidden="true" />
              Mi cuenta personal
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-[20px] border border-[#DCE4EF] bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#14285B] sm:text-lg">
              Información personal
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B] sm:text-sm">
              Consulta y actualiza los datos asociados a tu cuenta.
            </p>
          </div>

          <button
            type="button"
            onClick={onEditar}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D6E5FF] bg-[#EAF2FF] px-4 py-2 text-xs font-semibold text-[#0755D8] transition-colors hover:bg-[#DCEAFF] sm:text-sm"
          >
            <Pencil size={16} aria-hidden="true" />
            Editar perfil
          </button>
        </div>

        <div className="my-3 border-t border-[#E8EDF4]" />

        <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {campos.map(({ label, valor, icon: Icon }) => (
            <div
              key={label}
              className="min-w-0 rounded-xl border border-[#E8EDF4] bg-[#F8FAFC] px-4 py-2.5"
            >
              <dt className="flex items-center gap-2 text-xs font-medium text-[#64748B]">
                <Icon
                  size={17}
                  strokeWidth={1.8}
                  className="shrink-0 text-[#0755D8]"
                  aria-hidden="true"
                />
                {label}
              </dt>
              <dd className="mt-1.5 break-words text-sm font-semibold text-[#14285B]">
                {valor}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#D6E5FF] bg-[#EFF6FF] px-3 py-2.5">
          <ShieldCheck
            size={21}
            strokeWidth={1.8}
            className="shrink-0 text-[#0755D8]"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#14285B]">
              Protegemos tu información
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-[#475569]">
              Cualquier cambio en tus datos personales requiere confirmación mediante un enlace enviado a tu correo electrónico.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}