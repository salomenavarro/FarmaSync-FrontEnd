"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import Image from "next/image";
import Link from "next/link";
import ReCAPTCHA from "react-google-recaptcha";
import { motion } from "framer-motion";

import {
  User,
  CreditCard,
  Phone,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
} from "lucide-react";

import AuthLayout from "@/components/layout/AuthLayout";

import {
  registerSchema,
  RegisterFormValues,
} from "../schemas/register.schema";

import {
  useRegister,
  getRegisterErrorMessage,
} from "../hooks/useRegister";

// =========================================================
// BENEFICIOS
// =========================================================

const benefits = [
  "Consulta disponibilidad",
  "Haz reservas anticipadas",
  "Recibe notificaciones",
];

// =========================================================
// ESTILOS COMPARTIDOS
// =========================================================

const inputClassName = `
  h-[42px] w-full rounded-xl
  border border-[#D4E2F5]
  bg-[#F7FAFD] pl-10
  text-sm font-medium text-[#14285B]
  outline-none transition-all
  placeholder:text-[#8799B3]
  focus:border-[#0755D8]
  focus:bg-white
  focus:ring-2 focus:ring-[#0755D8]/15
`;

const labelClassName =
  "mb-1 block text-sm font-semibold text-[#14285B]";

const iconClassName =
  "pointer-events-none absolute left-3 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#3567AD]";

const errorClassName =
  "mt-1 text-xs font-medium text-red-600";

const eyeButtonClassName = `
  absolute right-1.5 top-1/2
  flex h-8 w-8 -translate-y-1/2
  items-center justify-center rounded-lg
  text-[#8799B3] transition-colors
  hover:bg-[#EAF2FF]
  hover:text-[#0755D8]
  focus-visible:outline-2
  focus-visible:outline-[#0755D8]
`;

// =========================================================
// COMPONENTE PRINCIPAL
// =========================================================

export default function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      confirmPassword: "",
      recaptchaToken: "",
    },
  });

  const registerMutation = useRegister();

  const onSubmit = (data: RegisterFormValues) => {
    registerMutation.mutate(data);
  };

  return (
    <AuthLayout>
      <div
        className="
          relative mx-auto grid w-full max-w-[1120px]
          grid-cols-1 items-center gap-4
          md:grid-cols-[0.8fr_1.2fr]
          md:gap-6 lg:gap-14
        "
      >

        {/* =================================================
            COLUMNA IZQUIERDA - BIENVENIDA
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
              Crea tu cuenta

              <span className="block text-[#0755D8]">
                en minutos
              </span>
            </h1>

            <p className="mt-4 max-w-[380px] text-base font-medium leading-relaxed text-[#526582] lg:text-[17px]">
              Únete a FarmaSync y disfruta de una forma
              más fácil, rápida y segura de acceder a
              tus medicamentos.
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
            mx-auto w-full max-w-[620px] min-w-0
            rounded-[26px] border border-[#E3EBF5]
            bg-white p-4
            shadow-[0_15px_50px_rgba(20,40,91,0.08)]
            sm:p-5 lg:p-6
          "
        >

          {/* ENCABEZADO */}

          <div className="mb-3">
            <h2 className="text-[26px] font-extrabold leading-tight tracking-tight text-[#14285B]">
              Crear cuenta
            </h2>

            <p className="mt-1 text-sm font-medium text-[#64748B]">
              Completa tus datos para comenzar
            </p>
          </div>

          {/* FORMULARIO */}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-3"
            noValidate
          >

            {/* =================================================
                CAMPOS DISTRIBUIDOS EN TRES FILAS
                ================================================= */}

            <div className="grid grid-cols-1 gap-x-3 gap-y-2.5 sm:grid-cols-2">

              {/* NOMBRE COMPLETO */}

              <div className="min-w-0">
                <label
                  htmlFor="nombreCompleto"
                  className={labelClassName}
                >
                  Nombre completo
                </label>

                <div className="relative">
                  <User
                    className={iconClassName}
                    aria-hidden="true"
                  />

                  <input
                    id="nombreCompleto"
                    type="text"
                    autoComplete="name"
                    placeholder="Nombre y apellido"
                    {...register("nombreCompleto")}
                    aria-invalid={!!errors.nombreCompleto}
                    className={`${inputClassName} pr-3`}
                  />
                </div>

                {errors.nombreCompleto && (
                  <p className={errorClassName}>
                    {errors.nombreCompleto.message}
                  </p>
                )}
              </div>

              {/* NÚMERO DE CÉDULA */}

              <div className="min-w-0">
                <label
                  htmlFor="numeroDocumento"
                  className={labelClassName}
                >
                  Número de cédula (CC)
                </label>

                <div className="relative">
                  <CreditCard
                    className={iconClassName}
                    aria-hidden="true"
                  />

                  <input
                    id="numeroDocumento"
                    type="text"
                    inputMode="numeric"
                    placeholder="1017123456"
                    {...register("numeroDocumento")}
                    aria-invalid={!!errors.numeroDocumento}
                    className={`${inputClassName} pr-3`}
                  />
                </div>

                {errors.numeroDocumento && (
                  <p className={errorClassName}>
                    {errors.numeroDocumento.message}
                  </p>
                )}
              </div>

              {/* TELÉFONO */}

              <div className="min-w-0">
                <label
                  htmlFor="telefono"
                  className={labelClassName}
                >
                  Teléfono / Celular
                </label>

                <div className="relative">
                  <Phone
                    className={iconClassName}
                    aria-hidden="true"
                  />

                  <input
                    id="telefono"
                    type="tel"
                    autoComplete="tel"
                    placeholder="3001234567"
                    {...register("telefono")}
                    aria-invalid={!!errors.telefono}
                    className={`${inputClassName} pr-3`}
                  />
                </div>

                {errors.telefono && (
                  <p className={errorClassName}>
                    {errors.telefono.message}
                  </p>
                )}
              </div>

              {/* CORREO ELECTRÓNICO */}

              <div className="min-w-0">
                <label
                  htmlFor="correo"
                  className={labelClassName}
                >
                  Correo electrónico
                </label>

                <div className="relative">
                  <Mail
                    className={iconClassName}
                    aria-hidden="true"
                  />

                  <input
                    id="correo"
                    type="email"
                    autoComplete="email"
                    placeholder="ejemplo@correo.com"
                    {...register("correo")}
                    aria-invalid={!!errors.correo}
                    className={`${inputClassName} pr-3`}
                  />
                </div>

                {errors.correo && (
                  <p className={errorClassName}>
                    {errors.correo.message}
                  </p>
                )}
              </div>

              {/* CONTRASEÑA */}

              <div className="min-w-0">
                <label
                  htmlFor="password"
                  className={labelClassName}
                >
                  Contraseña
                </label>

                <div className="relative">
                  <Lock
                    className={iconClassName}
                    aria-hidden="true"
                  />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    {...register("password")}
                    aria-invalid={!!errors.password}
                    className={`${inputClassName} pr-10`}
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
                    className={eyeButtonClassName}
                  >
                    {showPassword ? (
                      <EyeOff className="h-[17px] w-[17px]" />
                    ) : (
                      <Eye className="h-[17px] w-[17px]" />
                    )}
                  </button>
                </div>

                {errors.password && (
                  <p className={errorClassName}>
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* CONFIRMAR CONTRASEÑA */}

              <div className="min-w-0">
                <label
                  htmlFor="confirmPassword"
                  className={labelClassName}
                >
                  Confirmar contraseña
                </label>

                <div className="relative">
                  <Lock
                    className={iconClassName}
                    aria-hidden="true"
                  />

                  <input
                    id="confirmPassword"
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    autoComplete="new-password"
                    placeholder="••••••••"
                    {...register("confirmPassword")}
                    aria-invalid={!!errors.confirmPassword}
                    className={`${inputClassName} pr-10`}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(
                        (previous) => !previous,
                      )
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Ocultar confirmación de contraseña"
                        : "Mostrar confirmación de contraseña"
                    }
                    className={eyeButtonClassName}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-[17px] w-[17px]" />
                    ) : (
                      <Eye className="h-[17px] w-[17px]" />
                    )}
                  </button>
                </div>

                {errors.confirmPassword && (
                  <p className={errorClassName}>
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

            </div>

            {/* REQUISITOS DE LA CONTRASEÑA */}

            <p className="text-[11px] leading-tight text-[#64748B]">
              Mínimo 8 caracteres, una mayúscula y un número.
            </p>

            {/* =================================================
                RECAPTCHA
                ================================================= */}

            <div className="flex w-full flex-col items-center">

              <div className="flex h-[64px] w-full justify-center min-[360px]:h-[70px] min-[400px]:h-[78px]">
                <div className="w-[304px] shrink-0 origin-top scale-[0.8] min-[360px]:scale-90 min-[400px]:scale-100">

                  <ReCAPTCHA
                    sitekey={
                      process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY!
                    }
                    onChange={(token) =>
                      setValue(
                        "recaptchaToken",
                        token || "",
                        { shouldValidate: true },
                      )
                    }
                    onExpired={() =>
                      setValue(
                        "recaptchaToken",
                        "",
                        { shouldValidate: true },
                      )
                    }
                  />

                </div>
              </div>

              {errors.recaptchaToken && (
                <p className="mt-1 w-full text-center text-xs font-medium text-red-600">
                  {errors.recaptchaToken.message}
                </p>
              )}
            </div>

            {/* ERROR DEL SERVIDOR */}

            {registerMutation.isError && (
              <div
                role="alert"
                className="
                  rounded-xl border border-red-100
                  bg-red-50 px-3 py-2
                  text-xs font-medium text-red-600
                "
              >
                {getRegisterErrorMessage(
                  registerMutation.error,
                )}
              </div>
            )}

            {/* BOTÓN CREAR CUENTA */}

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={registerMutation.isPending}
              className="
                flex min-h-[44px] w-full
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
              {registerMutation.isPending
                ? "Creando cuenta..."
                : "Crear cuenta"}

              {!registerMutation.isPending && (
                <ArrowRight
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                />
              )}
            </motion.button>

          </form>

          {/* ENLACE DE INICIO DE SESIÓN */}

          <div className="mt-3 text-center">
            <p className="text-xs font-medium leading-relaxed text-[#64748B] sm:text-sm">
              ¿Ya tienes una cuenta?{" "}

              <Link
                href="/login"
                className="
                  font-bold text-[#0755D8]
                  transition-colors hover:text-[#14285B]
                  hover:underline
                "
              >
                Inicia sesión
              </Link>
            </p>
          </div>

        </motion.div>
      </div>
    </AuthLayout>
  );
}