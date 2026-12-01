import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Política de Privacidad | FarmaSync",
  description:
    "Política de tratamiento y protección de datos personales de los usuarios y beneficiarios de FarmaSync.",
};

export default function PoliticaDePrivacidadPage() {
  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-gradient-to-br from-[#EAF4FF] via-[#F4F9FF] to-[#DFEEFF] text-[#142D60]">
      {/* Fondo decorativo con halos, ondas y cruces médicas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        {/* Halos difuminados */}
        <div className="absolute -left-32 -top-24 h-72 w-72 rounded-full bg-[#6CB7FF]/25 blur-[110px] sm:h-96 sm:w-96" />
        <div className="absolute -right-24 top-48 h-80 w-80 rounded-full bg-[#08BDF2]/20 blur-[120px] sm:h-[28rem] sm:w-[28rem]" />
        <div className="absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-[#0755D8]/15 blur-[110px] sm:h-80 sm:w-80" />

        {/* Onda superior */}
        <svg
          className="absolute left-0 top-0 h-32 w-full sm:h-44"
          viewBox="0 0 1440 180"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 125C250 50 420 35 690 70C960 105 1170 155 1440 115V0H0V125Z"
            fill="#CFE5FF"
            fillOpacity="0.7"
          />
          <path
            d="M0 65C270 25 470 5 760 45C1040 85 1240 115 1440 75V0H0V65Z"
            fill="#E3F0FF"
            fillOpacity="0.85"
          />
        </svg>

        {/* Onda inferior */}
        <svg
          className="absolute bottom-0 left-0 h-28 w-full opacity-60 sm:h-36"
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 90C220 10 390 150 650 105C900 60 1110 25 1440 145V160H0V90Z"
            fill="#C7E2FF"
          />
          <path
            d="M0 55C270 125 430 50 690 70C1000 95 1190 145 1440 105V160H0V55Z"
            fill="#D8EAFF"
          />
        </svg>

        {/* Cruces médicas decorativas */}
        <svg
          className="absolute left-[6%] top-28 h-10 w-10 text-[#0875ED]/15 sm:h-12 sm:w-12"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7V2z" />
        </svg>

        <svg
          className="absolute right-[8%] top-36 h-14 w-14 text-[#08BDF2]/20 sm:h-16 sm:w-16"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7V2z" />
        </svg>

        <svg
          className="absolute left-[4%] top-1/2 hidden h-14 w-14 -translate-y-1/2 text-[#0755D8]/12 md:block"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7V2z" />
        </svg>

        <svg
          className="absolute right-[5%] top-[62%] hidden h-11 w-11 text-[#0875ED]/15 md:block"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7V2z" />
        </svg>

        <svg
          className="absolute bottom-24 left-[12%] h-9 w-9 text-[#08BDF2]/20 sm:h-11 sm:w-11"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7V2z" />
        </svg>

        <svg
          className="absolute bottom-28 right-[14%] h-12 w-12 text-[#0755D8]/15"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7V2z" />
        </svg>
      </div>

      {/* Barra superior con logo y botón hacia los extremos */}
      <header className="sticky top-0 z-20 border-b border-[#CBE0FA] bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8 sm:py-4 lg:px-12">
          <Link href="/" className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Image
              src="/images/logoficial.png"
              alt="FarmaSync"
              width={44}
              height={44}
              className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
            />
            <span className="truncate text-lg font-extrabold tracking-tight text-[#142D60] sm:text-xl">
              FarmaSync
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#C7DAF7] bg-[#F5F9FF] px-3.5 py-2 text-xs font-semibold text-[#0755D8] transition-colors hover:bg-[#E8F1FF] sm:px-4"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Volver al inicio</span>
          </Link>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="mx-auto max-w-4xl px-3.5 py-7 sm:px-6 sm:py-12 lg:py-14">
        <div className="rounded-2xl border border-[#CFE2FA] bg-white/95 p-5 shadow-[0_14px_40px_rgba(15,42,117,0.08)] backdrop-blur-sm sm:rounded-3xl sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F1FF] px-3.5 py-1.5 text-xs font-bold text-[#0755D8]">
            <Lock size={15} aria-hidden="true" />
            <span>Protección de Datos</span>
          </div>

          <h1 className="mt-4 text-xl font-extrabold tracking-tight text-[#142D60] sm:text-3xl">
            Política de Privacidad y Tratamiento de Datos
          </h1>

          <p className="mt-2 text-xs font-medium text-[#64748B]">
            Última actualización: noviembre de 2026
          </p>

          <div className="mt-7 space-y-6 text-sm leading-relaxed text-[#304B75] sm:mt-8">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#142D60]">
                1. Marco normativo y compromiso
              </h2>
              <p>
                En <strong>FarmaSync</strong> protegemos la confidencialidad,
                integridad y seguridad de la información de nuestros usuarios de
                conformidad con la <strong>Ley 1581 de 2012</strong> y demás
                normas aplicables sobre protección de datos personales en
                Colombia.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#142D60]">
                2. Datos personales que recopilamos
              </h2>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Datos de identificación y contacto:</strong> nombre
                  completo, tipo y número de documento, correo electrónico y
                  teléfono del titular de la cuenta.
                </li>
                <li>
                  <strong>Datos del Plan Familiar:</strong> nombres, apellidos,
                  tipo y número de documento, fecha de nacimiento y parentesco de
                  los dependientes registrados por el titular.
                </li>
                <li>
                  <strong>Datos asociados a la dispensación:</strong> número de
                  orden médica, medicamento reservado, sede de retiro, historial
                  de reservas y notificaciones del servicio.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#142D60]">
                3. Finalidad del tratamiento
              </h2>
              <p>
                Los datos recopilados se utilizan exclusivamente para autenticar
                el acceso seguro según el rol del usuario, gestionar las
                reservas de medicamentos para el titular y su grupo familiar,
                validar la entrega en ventanilla mediante código QR o código de
                reserva, y enviar notificaciones sobre el estado de las
                solicitudes o alertas de disponibilidad.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#142D60]">
                4. Medidas de seguridad
              </h2>
              <p>
                Implementamos cifrado de contraseñas, control de acceso basado en
                roles (Paciente, Farmacéutico y Administrador EPS), gestión
                segura de sesiones y trazabilidad de auditoría en las
                operaciones de alistamiento y entrega. FarmaSync no comercializa
                ni cede datos personales a terceros ajenos a la operación del
                servicio farmacéutico.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#142D60]">
                5. Derechos del titular (Habeas Data)
              </h2>
              <p>
                Como titular de los datos puedes conocer, actualizar, rectificar
                o solicitar la supresión de tu información personal, así como
                gestionar los registros de tus dependientes. Para ejercer estos
                derechos o resolver dudas sobre privacidad, escríbenos a{" "}
                <a
                  href="mailto:farmasync.soporte@gmail.com"
                  className="break-all font-semibold text-[#0755D8] hover:underline"
                >
                  farmasync.soporte@gmail.com
                </a>
                .
              </p>
            </section>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-[#E8EDF5] pt-6 text-xs text-[#64748B] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#142D60]">
              <ShieldCheck
                size={16}
                className="shrink-0 text-[#0755D8]"
                aria-hidden="true"
              />
              <span>Cumplimiento Ley 1581 de 2012 · Colombia</span>
            </span>

            <Link
              href="/terminos-y-condiciones"
              className="font-semibold text-[#0755D8] hover:underline"
            >
              Ver Términos y Condiciones →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}