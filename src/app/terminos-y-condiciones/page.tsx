import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { ArrowLeft, FileText, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Términos y Condiciones | FarmaSync",
  description:
    "Condiciones de uso de la plataforma de consulta de disponibilidad y reserva anticipada de medicamentos FarmaSync.",
};

export default function TerminosYCondicionesPage() {
  return (
    <div className="relative isolate min-h-screen overflow-x-clip bg-gradient-to-br from-[#EAF4FF] via-[#F4F9FF] to-[#DFEEFF] text-[#142D60]">
      {/* Fondo decorativo con halos, ondas y cruces médicas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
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
            <FileText size={15} aria-hidden="true" />
            <span>Información Legal</span>
          </div>

          <h1 className="mt-4 text-xl font-extrabold tracking-tight text-[#142D60] sm:text-3xl">
            Términos y Condiciones de Uso
          </h1>

          <p className="mt-2 text-xs font-medium text-[#64748B]">
            Última actualización: noviembre de 2026
          </p>

          <div className="mt-7 space-y-6 text-sm leading-relaxed text-[#304B75] sm:mt-8">
            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#142D60]">
                1. Naturaleza del servicio
              </h2>
              <p>
                <strong>FarmaSync</strong> es una plataforma digital de consulta
                de disponibilidad lógica y reserva anticipada de medicamentos en
                sedes de farmacia afiliadas. La reserva generada en la aplicación
                aparta temporalmente una unidad del inventario lógico, pero{" "}
                <strong>no sustituye la validación médica ni farmacéutica</strong>.
                La entrega definitiva en ventanilla está sujeta a la verificación
                presencial de la fórmula u orden médica vigente y del documento
                de identidad del titular o beneficiario.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#142D60]">
                2. Registro, roles y Plan Familiar
              </h2>
              <p>
                El acceso a la plataforma es personal e intransferible mediante
                número de documento y contraseña. Los pacientes titulares pueden
                gestionar reservas propias o para los integrantes inscritos en su
                sección <em>&ldquo;Mi Grupo Familiar&rdquo;</em> (hijos o
                adultos mayores a cargo), garantizando que la información
                documental registrada sea veraz y actualizada.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#142D60]">
                3. Reglas de reserva, prórroga y cancelación
              </h2>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Límite simultáneo:</strong> Cada cuenta puede mantener
                  hasta <strong>5 reservas activas simultáneas</strong> para
                  cubrir tratamientos formulados y evitar acaparamiento.
                </li>
                <li>
                  <strong>Días y horarios de retiro:</strong> Las reservas se
                  programan en días hábiles (lunes a viernes, excluyendo
                  festivos nacionales en Colombia) dentro de las franjas
                  horarias de atención de cada sede.
                </li>
                <li>
                  <strong>Prórroga única:</strong> Si no puedes asistir en la
                  fecha programada, podrás solicitar <strong>1 prórroga</strong>{" "}
                  antes del vencimiento para reprogramar el retiro en una franja
                  disponible del <strong>siguiente día hábil</strong>.
                </li>
                <li>
                  <strong>Cancelación voluntaria y expiración:</strong> Puedes
                  cancelar tu reserva antes del vencimiento para liberar la
                  unidad al inventario. Si el plazo expira sin que el
                  medicamento haya sido reclamado, el sistema liberará
                  automáticamente la reserva.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#142D60]">
                4. Requisitos para el reclamo en sede
              </h2>
              <p>
                Al acudir a la farmacia seleccionada, el usuario deberá
                presentar el código alfanumérico o código QR de la reserva junto
                con la fórmula médica física/electrónica válida y el documento
                de identidad correspondiente. La farmacia podrá rechazar la
                entrega si la orden médica está vencida, presenta
                inconsistencias o no corresponde al medicamento reservado.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#142D60]">
                5. Contacto y soporte
              </h2>
              <p>
                Para inquietudes, reportes operativos o soporte técnico sobre el
                uso de la plataforma, puedes comunicarte con nuestro equipo al
                correo{" "}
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
              <span>FarmaSync · Plataforma de gestión farmacéutica</span>
            </span>

            <Link
              href="/politica-de-privacidad"
              className="font-semibold text-[#0755D8] hover:underline"
            >
              Ver Política de Privacidad →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}