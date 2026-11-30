"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

import {
  CreditCard,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Check,
} from "lucide-react";

import AuthLayout from "@/components/layout/AuthLayout";

import {
  forgotPasswordSchema,
  ForgotPasswordFormValues,
} from "../schemas/forgot-password.schema";

import {
  useForgotPassword,
  getForgotPasswordErrorMessage,
} from "../hooks/useForgotPassword";

// =========================================================
// BENEFICIOS
// =========================================================

const benefits = [
  "Recuperación fácil y segura",
  "Protección de tus datos personales",
  "Acceso nuevamente a tu cuenta",
];

// =========================================================
// COMPONENTE PRINCIPAL
// =========================================================

export default function ForgotPasswordForm() {
  const [isSuccess, setIsSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const forgotMutation = useForgotPassword();

  const onSubmit = (data: ForgotPasswordFormValues) => {
    forgotMutation.mutate(data, {
      onSuccess: () => setIsSuccess(true),
    });
  };

  return (
    <AuthLayout>
      <div
        className="
          relative mx-auto grid w-full max-w-[1080px]
          grid-cols-1 items-center gap-6
          md:grid-cols-[1fr_1.05fr]
          md:gap-10 lg:gap-20
        "
      >

        {/* =================================================
            COLUMNA IZQUIERDA
            ================================================= */}

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col lg:pl-5"
        >

          {/* LOGO OFICIAL */}

          <div className="flex items-center justify-center gap-3 md:justify-start">
            <Image
              src="/images/logoficial.png"
              alt="Logo de FarmaSync"
              width={64}
              height={64}
              priority
              className="
                h-12 w-12 rounded-full object-contain
                lg:h-16 lg:w-16
              "
            />

            <span className="text-[26px] font-extrabold tracking-tight text-[#14285B] lg:text-[30px]">
              FarmaSync
            </span>
          </div>

          {/* TÍTULO Y DESCRIPCIÓN */}

          <div className="mt-8 hidden md:block">
            <h1 className="text-[36px] font-extrabold leading-[1.12] tracking-tight text-[#14285B] lg:text-[46px] xl:text-[50px]">
              Recupera el acceso

              <span className="block text-[#0755D8]">
                a tu cuenta
              </span>
            </h1>

            <p className="mt-4 max-w-[400px] text-base font-medium leading-relaxed text-[#526582] lg:text-[17px]">
              Recupera tu contraseña de manera fácil y segura
              para seguir disfrutando de todos los beneficios
              de FarmaSync.
            </p>

            {/* BENEFICIOS */}

            <ul className="mt-6 space-y-3">
              {benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-center gap-3"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#DCEBFF] text-[#0755D8]">
                    <Check
                      className="h-4 w-4"
                      strokeWidth={3}
                      aria-hidden="true"
                    />
                  </span>

                  <span className="text-[15px] font-medium text-[#344B70]">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>
          </div>

        </motion.div>

        {/* =================================================
            COLUMNA DERECHA - TARJETA
            ================================================= */}

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="
            mx-auto w-full max-w-[480px] min-w-0
            rounded-[26px] border border-[#E3EBF5]
            bg-white p-5
            shadow-[0_15px_50px_rgba(20,40,91,0.08)]
            sm:p-7 lg:p-8
          "
        >

          {isSuccess ? (

            /* =================================================
                CONFIRMACIÓN DE ENVÍO
                ================================================= */

            <div className="space-y-5 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF2FF] text-[#0755D8]">
                <CheckCircle2
                  className="h-8 w-8"
                  aria-hidden="true"
                />
              </div>

              <div role="status">
                <h2 className="text-[26px] font-extrabold tracking-tight text-[#14285B]">
                  Revisa tu correo
                </h2>

                <p className="mt-3 text-sm font-medium leading-relaxed text-[#64748B]">
                  Si el documento está asociado a una cuenta,
                  recibirás las instrucciones para recuperar
                  tu contraseña.
                </p>

                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                  Recuerda revisar también tu bandeja de
                  correo no deseado.
                </p>
              </div>

              <Link
                href="/login"
                className="
                  inline-flex min-h-[46px] w-full
                  items-center justify-center gap-2
                  rounded-full bg-gradient-to-r
                  from-[#0645D8] to-[#0879EF]
                  px-5 py-3 text-sm font-bold text-white
                  shadow-[0_8px_20px_rgba(7,85,216,0.20)]
                  transition-all hover:from-[#043BC0]
                  hover:to-[#0669D9]
                "
              >
                Volver al inicio de sesión

                <ArrowRight
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                />
              </Link>

            </div>

          ) : (

            /* =================================================
                FORMULARIO DE RECUPERACIÓN
                ================================================= */

            <>

              <div className="mb-6">
                <h2 className="text-[26px] font-extrabold leading-tight tracking-tight text-[#14285B] sm:text-[28px]">
                  Recuperar contraseña
                </h2>

                <p className="mt-2 text-sm font-medium leading-relaxed text-[#64748B]">
                  Ingresa tu número de documento registrado
                  para recibir las instrucciones de recuperación
                  en tu correo electrónico.
                </p>
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-5"
                noValidate
              >

                {/* NÚMERO DE DOCUMENTO */}

                <div>
                  <label
                    htmlFor="numeroDocumento"
                    className="mb-1.5 block text-sm font-semibold text-[#14285B]"
                  >
                    Número de cédula (CC)
                  </label>

                  <div className="relative">

                    <CreditCard
                      className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#3567AD]"
                      aria-hidden="true"
                    />

                    <input
                      id="numeroDocumento"
                      type="text"
                      inputMode="numeric"
                      placeholder="Ej: 1017123456"
                      {...register("numeroDocumento")}
                      aria-invalid={!!errors.numeroDocumento}
                      className="
                        h-[46px] w-full rounded-xl
                        border border-[#D4E2F5]
                        bg-[#F7FAFD] pl-11 pr-3
                        text-sm font-medium text-[#14285B]
                        outline-none transition-all
                        placeholder:text-[#8799B3]
                        focus:border-[#0755D8]
                        focus:bg-white
                        focus:ring-2 focus:ring-[#0755D8]/15
                      "
                    />

                  </div>

                  {errors.numeroDocumento && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.numeroDocumento.message}
                    </p>
                  )}
                </div>

                {/* ERROR DEL SERVIDOR */}

                {forgotMutation.isError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600"
                  >
                    {getForgotPasswordErrorMessage(
                      forgotMutation.error,
                    )}
                  </div>
                )}

                {/* BOTÓN ENVIAR */}

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={forgotMutation.isPending}
                  className="
                    flex min-h-[46px] w-full
                    items-center justify-center gap-3
                    rounded-full bg-gradient-to-r
                    from-[#0645D8] to-[#0879EF]
                    px-5 py-2.5 text-sm font-bold text-white
                    shadow-[0_8px_20px_rgba(7,85,216,0.20)]
                    transition-all hover:from-[#043BC0]
                    hover:to-[#0669D9]
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                  "
                >
                  {forgotMutation.isPending
                    ? "Enviando instrucciones..."
                    : "Enviar instrucciones"}

                  {!forgotMutation.isPending && (
                    <ArrowRight
                      className="h-[18px] w-[18px]"
                      aria-hidden="true"
                    />
                  )}
                </motion.button>

              </form>

              {/* VOLVER AL LOGIN */}

              <div className="mt-6 text-center">
                <Link
                  href="/login"
                  className="
                    inline-flex items-center justify-center
                    gap-2 text-sm font-semibold text-[#0755D8]
                    transition-colors hover:text-[#14285B]
                    hover:underline
                  "
                >
                  <ArrowLeft
                    className="h-4 w-4"
                    aria-hidden="true"
                  />

                  Volver al inicio de sesión
                </Link>
              </div>

            </>

          )}

        </motion.div>
      </div>
    </AuthLayout>
  );
}