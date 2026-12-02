"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  UserRound,
  Phone,
  Mail,
  ContactRound,
  Save,
  X,
  Info,
  LockKeyhole,
} from "lucide-react";

import {
  perfilSchema,
  type PerfilFormValues,
} from "../schemas/perfil.schema";

import type { PerfilPaciente } from "../types";

interface EditarPerfilFormProps {
  perfil: PerfilPaciente;
  telefono?: string;
  onCancelar: () => void;
  onGuardar: (data: PerfilFormValues) => Promise<void>;
}

const INPUT_CLASS =
  "w-full rounded-xl border border-[#DCE4EF] bg-white py-2.5 pl-11 pr-4 text-sm text-[#14285B] outline-none transition-colors placeholder:text-[#94A3B8] focus:border-[#0755D8] focus:ring-2 focus:ring-[#0755D8]/10";

const LABEL_CLASS =
  "mb-1.5 block text-sm font-semibold text-[#14285B]";

const ERROR_CLASS =
  "mt-1 text-xs font-medium text-red-600";

export default function EditarPerfilForm({
  perfil,
  telefono,
  onCancelar,
  onGuardar,
}: EditarPerfilFormProps) {
  const esDocumentoProvisional =
    !perfil.numeroDocumento || perfil.numeroDocumento.startsWith("GOO-");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PerfilFormValues>({
    resolver: zodResolver(perfilSchema),
    defaultValues: {
      nombreCompleto: perfil.nombreCompleto,
      numeroDocumento: esDocumentoProvisional ? "" : perfil.numeroDocumento,
      telefono: telefono ?? "",
      correo: perfil.correo,
    },
  });

  async function onSubmit(data: PerfilFormValues) {
    try {
      await onGuardar(data);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "No fue posible enviar la solicitud de actualización.";
      setError("root", {
        message: Array.isArray(msg) ? msg[0] : msg,
      });
    }
  }

  return (
    <section className="rounded-[20px] border border-[#DCE4EF] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#14285B]">
            Editar información personal
          </h2>
          <p className="mt-0.5 text-sm text-[#64748B]">
            Actualiza tus datos obligatorios. Te enviaremos un enlace de confirmación a tu correo.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancelar}
          disabled={isSubmitting}
          aria-label="Cancelar edición"
          className="shrink-0 rounded-lg p-2 text-[#64748B] transition-colors hover:bg-[#EFF6FF] hover:text-[#0755D8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0755D8] disabled:opacity-50"
        >
          <X size={20} />
        </button>
      </div>

      <div className="my-3 border-t border-[#E8EDF4]" />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
        <div className="grid grid-cols-1 gap-x-5 gap-y-3 sm:grid-cols-2">
          {/* Nombre completo */}
          <div className="min-w-0">
            <label htmlFor="perfil-nombre" className={LABEL_CLASS}>
              Nombre completo *
            </label>
            <div className="relative">
              <UserRound
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="perfil-nombre"
                type="text"
                autoComplete="name"
                placeholder="Ingresa tu nombre completo"
                className={INPUT_CLASS}
                {...register("nombreCompleto")}
              />
            </div>
            {errors.nombreCompleto && (
              <p className={ERROR_CLASS}>{errors.nombreCompleto.message}</p>
            )}
          </div>

          {/* Teléfono */}
          <div className="min-w-0">
            <label htmlFor="perfil-telefono" className={LABEL_CLASS}>
              Teléfono *
            </label>
            <div className="relative">
              <Phone
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="perfil-telefono"
                type="tel"
                autoComplete="tel"
                placeholder="Ej. 3001234567"
                className={INPUT_CLASS}
                {...register("telefono")}
              />
            </div>
            {errors.telefono && (
              <p className={ERROR_CLASS}>{errors.telefono.message}</p>
            )}
          </div>

          {/* Documento de identidad */}
          <div className="min-w-0">
            <label htmlFor="perfil-documento" className={LABEL_CLASS}>
              Documento de identidad *
            </label>
            <div className="relative">
              <ContactRound
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              {esDocumentoProvisional ? (
                <input
                  id="perfil-documento"
                  type="text"
                  inputMode="numeric"
                  placeholder="Ingresa tu número de cédula (sin puntos)"
                  className={INPUT_CLASS}
                  {...register("numeroDocumento")}
                />
              ) : (
                <>
                  <input
                    id="perfil-documento"
                    type="text"
                    value={perfil.numeroDocumento}
                    readOnly
                    className={`${INPUT_CLASS} cursor-default read-only:bg-[#F8FAFC] read-only:pr-10`}
                  />
                  <LockKeyhole
                    size={16}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                    aria-hidden="true"
                  />
                </>
              )}
            </div>
            {errors.numeroDocumento ? (
              <p className={ERROR_CLASS}>{errors.numeroDocumento.message}</p>
            ) : (
              <p className="mt-1 text-xs text-[#64748B]">
                {esDocumentoProvisional
                  ? "Tu cuenta tiene un ID temporal. Registra tu documento real para poder reservar medicamentos."
                  : "Tu documento ya está verificado y no puede modificarse."}
              </p>
            )}
          </div>

          {/* Correo electrónico */}
          <div className="min-w-0">
            <label htmlFor="perfil-correo" className={LABEL_CLASS}>
              Correo electrónico *
            </label>
            <div className="relative">
              <Mail
                size={19}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="perfil-correo"
                type="email"
                autoComplete="email"
                placeholder="correo@ejemplo.com"
                className={INPUT_CLASS}
                {...register("correo")}
              />
            </div>
            {errors.correo ? (
              <p className={ERROR_CLASS}>{errors.correo.message}</p>
            ) : (
              <p className="mt-1 text-xs text-[#64748B]">
                Recibirás un correo para confirmar los cambios realizados.
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-[#D6E5FF] bg-[#EFF6FF] px-3 py-2.5">
          <Info
            size={18}
            className="shrink-0 text-[#0755D8]"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-[#475569]">
            Al guardar, te enviaremos un enlace de verificación al correo electrónico. Los cambios se aplicarán en cuanto hagas clic en ese enlace.
          </p>
        </div>

        {errors.root?.message && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {errors.root.message}
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-[#E8EDF4] pt-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancelar}
            disabled={isSubmitting}
            className="inline-flex items-center justify-center rounded-xl border border-[#0755D8] bg-white px-5 py-2.5 text-sm font-semibold text-[#0755D8] transition-colors hover:bg-[#EFF6FF] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0755D8] px-5 py-2.5 text-sm font-semibold text-white transition-colors enabled:hover:bg-[#0648B8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={17} aria-hidden="true" />
            {isSubmitting ? "Enviando verificación..." : "Guardar y verificar"}
          </button>
        </div>
      </form>
    </section>
  );
}