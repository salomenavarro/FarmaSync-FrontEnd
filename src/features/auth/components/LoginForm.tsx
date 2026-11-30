"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  CreditCard,
  Lock,
  Check,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";
import AuthLayout from "@/components/layout/AuthLayout";
import {
  loginSchema,
  LoginFormValues,
} from "../schemas/login.schema";
import {
  useLogin,
  getLoginErrorMessage,
} from "../hooks/useLogin";
import {
  GoogleLogin,
  CredentialResponse,
} from "@react-oauth/google";
import { loginWithGoogle } from "../services/auth.service";
import { getRedirectPathByUser } from "../utils/role-redirect";

// =========================================================
// BENEFICIOS
// =========================================================

const benefits = [
  "Consulta disponibilidad",
  "Haz reservas anticipadas",
  "Recibe notificaciones",
];

// =========================================================
// COMPONENTE PRINCIPAL
// =========================================================

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const loginMutation = useLogin();

  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate(data);
  };

  // =======================================================
  // INICIO DE SESIÓN CON GOOGLE
  // =======================================================

  const handleGoogleSuccess = async (
    credentialResponse: CredentialResponse,
  ) => {
    try {
      if (!credentialResponse.credential) return;

      const usuario = await loginWithGoogle(
        credentialResponse.credential,
      );

      window.location.href = getRedirectPathByUser(usuario);
    } catch (error: unknown) {
      console.error(
        "Error al autenticar con el backend:",
        error,
      );
    }
  };

  return (
    <AuthLayout>
      <div
        className="
          relative mx-auto grid w-full max-w-[1080px]
          grid-cols-1 items-center gap-6
          md:grid-cols-[1fr_1.05fr] md:gap-10
          lg:gap-20
        "
      >

        {/* =================================================
            COLUMNA IZQUIERDA - BIENVENIDA
            ================================================= */}

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col md:py-4 lg:pl-5"
        >

          {/* LOGO */}

          <div className="flex items-center justify-center gap-3 md:justify-start">
            <Image
              src="/images/logoficial.png"
              alt="Logo de FarmaSync"
              width={64}
              height={64}
              priority
              className="
                h-12 w-12 rounded-full object-contain
                sm:h-14 sm:w-14
                lg:h-16 lg:w-16
              "
            />

            <span className="text-[26px] font-extrabold tracking-tight text-[#14285B] lg:text-[30px]">
              FarmaSync
            </span>
          </div>

          {/* TÍTULO Y DESCRIPCIÓN */}

          <div className="mt-8 hidden md:block lg:mt-10">
            <h1 className="text-[38px] font-extrabold leading-[1.12] tracking-tight text-[#14285B] lg:text-[50px]">
              Bienvenido

              <span className="block text-[#0755D8]">
                de nuevo
              </span>
            </h1>

            <p className="mt-4 max-w-[380px] text-base font-medium leading-relaxed text-[#526582] lg:text-[17px]">
              Inicia sesión y accede a tus medicamentos de
              forma rápida y segura.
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

                  <span className="text-sm font-medium text-[#344B70] lg:text-[15px]">
                    {benefit}
                  </span>
                </li>
              ))}
            </ul>
          </div>

        </motion.div>

        {/* =================================================
            COLUMNA DERECHA - FORMULARIO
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

          {/* ENCABEZADO */}

          <div className="mb-5">
            <h2 className="text-[26px] font-extrabold tracking-tight text-[#14285B] sm:text-[28px]">
              Iniciar sesión
            </h2>

            <p className="mt-1 text-sm font-medium leading-relaxed text-[#64748B]">
              Ingresa tus datos para continuar
            </p>
          </div>

          {/* FORMULARIO */}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-3.5"
            noValidate
          >

            {/* NÚMERO DE CÉDULA */}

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
                  autoComplete="username"
                  placeholder="Ej: 1017123456"
                  {...register("numeroDocumento")}
                  aria-invalid={!!errors.numeroDocumento}
                  className="
                    h-[46px] w-full rounded-xl
                    border border-[#D4E2F5]
                    bg-[#F7FAFD] pl-11 pr-4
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

            {/* CONTRASEÑA */}

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-[#14285B]"
              >
                Contraseña
              </label>

              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#3567AD]"
                  aria-hidden="true"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register("password")}
                  aria-invalid={!!errors.password}
                  className="
                    h-[46px] w-full rounded-xl
                    border border-[#D4E2F5]
                    bg-[#F7FAFD] pl-11 pr-12
                    text-sm font-medium text-[#14285B]
                    outline-none transition-all
                    placeholder:text-[#8799B3]
                    focus:border-[#0755D8]
                    focus:bg-white
                    focus:ring-2 focus:ring-[#0755D8]/15
                  "
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  aria-label={
                    showPassword
                      ? "Ocultar contraseña"
                      : "Mostrar contraseña"
                  }
                  className="
                    absolute right-2 top-1/2
                    flex h-9 w-9 -translate-y-1/2
                    items-center justify-center rounded-lg
                    text-[#8799B3] transition-colors
                    hover:bg-[#EAF2FF]
                    hover:text-[#0755D8]
                    focus-visible:outline-2
                    focus-visible:outline-[#0755D8]
                  "
                >
                  {showPassword ? (
                    <EyeOff className="h-[18px] w-[18px]" />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* RECUPERAR CONTRASEÑA */}

            <div className="flex justify-end">
              <Link
                href="/recuperar_password"
                className="
                  text-xs font-semibold text-[#0755D8]
                  transition-colors hover:text-[#14285B]
                  hover:underline
                "
              >
                ¿Olvidaste tu contraseña?
              </Link>
            </div>

            {/* ERROR DEL SERVIDOR */}

            {loginMutation.isError && (
              <div
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-600"
              >
                {getLoginErrorMessage(loginMutation.error)}
              </div>
            )}

            {/* BOTÓN INICIAR SESIÓN */}

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loginMutation.isPending}
              className="
                flex min-h-[46px] w-full
                items-center justify-center gap-3
                rounded-full
                bg-gradient-to-r
                from-[#0645D8] to-[#0879EF]
                px-5 py-2.5
                text-sm font-bold text-white
                shadow-[0_8px_20px_rgba(7,85,216,0.20)]
                transition-all
                hover:from-[#043BC0]
                hover:to-[#0669D9]
                disabled:cursor-not-allowed
                disabled:opacity-60
              "
            >
              {loginMutation.isPending
                ? "Ingresando..."
                : "Iniciar sesión"}

              {!loginMutation.isPending && (
                <ArrowRight
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                />
              )}
            </motion.button>

          </form>

          {/* SEPARADOR */}

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#DFE8F4]" />

            <span className="shrink-0 text-xs font-medium text-[#64748B]">
              O continúa con
            </span>

            <div className="h-px flex-1 bg-[#DFE8F4]" />
          </div>

          {/* INICIO DE SESIÓN CON GOOGLE */}

          <div className="flex w-full min-w-0 justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() =>
                console.error(
                  "Error al iniciar sesión en Google",
                )
              }
              shape="pill"
              theme="outline"
              size="large"
              width="250"
            />
          </div>

          {/* ENLACE DE REGISTRO */}

          <div className="mt-5 text-center">
            <p className="text-xs font-medium leading-relaxed text-[#64748B] sm:text-sm">
              ¿No tienes una cuenta?{" "}

              <Link
                href="/registro"
                className="
                  font-bold text-[#0755D8]
                  transition-colors hover:text-[#14285B]
                  hover:underline
                "
              >
                Regístrate
              </Link>
            </p>
          </div>

        </motion.div>
      </div>
    </AuthLayout>
  );
}