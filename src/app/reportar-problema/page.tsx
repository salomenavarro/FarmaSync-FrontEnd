"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  LifeBuoy,
  Send,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Mail,
  ShieldCheck,
  Clock,
} from "lucide-react";

const CATEGORIAS = [
  "Error al consultar disponibilidad o sedes",
  "Inconveniente con una reserva o prórroga",
  "Problema en ventanilla / validación en farmacia",
  "Error con mi Plan Familiar o acceso a la cuenta",
  "Otro inconveniente técnico",
];

const SEDES = [
  "No aplica / General",
  "FarmaSync Sede Bello Centro",
  "FarmaSync Sede Niquía",
  "FarmaSync Sede Medellín Poblado",
];

export default function ReportarProblemaPage() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [categoria, setCategoria] = useState(CATEGORIAS[0]);
  const [codigoReserva, setCodigoReserva] = useState("");
  const [sede, setSede] = useState(SEDES[0]);
  const [descripcion, setDescripcion] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setEnviado(false);
    setEnviando(true);

    try {
      const response = await fetch("/api/soporte/reportar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          correo,
          categoria,
          codigoReserva,
          sede,
          descripcion,
        }),
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "No se pudo enviar el reporte.");
      }

      setEnviado(true);
      setNombre("");
      setCorreo("");
      setCategoria(CATEGORIAS[0]);
      setCodigoReserva("");
      setSede(SEDES[0]);
      setDescripcion("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al enviar el reporte."
      );
    } finally {
      setEnviando(false);
    }
  }

  async function copiarCorreoSoporte() {
    try {
      await navigator.clipboard.writeText("farmasync.soporte@gmail.com");
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      setCopiado(false);
    }
  }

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

      {/* Barra superior */}
      <header className="border-b border-[#CBE0FA] bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4">
          <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <Image
              src="/images/logoficial.png"
              alt="FarmaSync"
              width={40}
              height={40}
              className="h-8 w-8 shrink-0 object-contain sm:h-9 sm:w-9"
            />
            <span className="truncate text-lg font-extrabold tracking-tight text-[#142D60] sm:text-xl">
              FarmaSync
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-[#C7DAF7] bg-[#F5F9FF] px-3 py-2 text-xs font-semibold text-[#0755D8] transition-colors hover:bg-[#E8F1FF] sm:px-3.5"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Volver al inicio</span>
          </Link>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="mx-auto max-w-4xl px-3.5 py-7 sm:px-6 sm:py-12 lg:py-14">
        <div className="overflow-hidden rounded-2xl border border-[#CFE2FA] bg-white/95 shadow-[0_14px_40px_rgba(15,42,117,0.08)] backdrop-blur-sm sm:rounded-3xl">
          {/* Cabecera con el azul y ondas del banner del dashboard */}
          <div className="relative overflow-hidden bg-gradient-to-r from-[#081F5C] via-[#0A3FA8] to-[#0B67D8] px-5 py-7 text-white sm:px-10 sm:py-9">
            {/* Capas de ondas y aros inspiradas en el banner del dashboard */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
              viewBox="0 0 900 260"
              preserveAspectRatio="none"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M280 0C360 95 510 120 690 75C780 52 845 25 900 0V260H280V0Z"
                fill="#1155C9"
                fillOpacity="0.55"
              />
              <path
                d="M450 260C510 155 640 115 900 135V260H450Z"
                fill="#1674E8"
                fillOpacity="0.45"
              />
              <circle
                cx="790"
                cy="115"
                r="118"
                stroke="#63B3FF"
                strokeOpacity="0.22"
                strokeWidth="2"
              />
              <circle
                cx="825"
                cy="125"
                r="76"
                stroke="#8EC8FF"
                strokeOpacity="0.18"
                strokeWidth="1.5"
              />
            </svg>

            <div className="relative z-10 min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-sm sm:px-3.5 sm:text-xs">
                <LifeBuoy size={14} aria-hidden="true" />
                <span>Centro de Soporte FarmaSync</span>
              </div>

              <h1 className="mt-3.5 text-xl font-extrabold tracking-tight sm:text-3xl">
                Reportar un Problema
              </h1>

              <p className="mt-2 max-w-2xl break-words text-xs leading-relaxed text-white/90 sm:text-sm">
                Cuéntanos qué ocurrió con tu consulta, reserva o validación en
                farmacia. Tu reporte llegará directamente a nuestro equipo de
                soporte (
                <strong className="break-all">farmasync.soporte@gmail.com</strong>
                ).
              </p>

              <div className="mt-4 flex flex-col gap-2 text-xs font-medium text-white/90 sm:flex-row sm:flex-wrap sm:gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck size={15} className="shrink-0" aria-hidden="true" />
                  <span>Atención directa al paciente</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={15} className="shrink-0" aria-hidden="true" />
                  <span>Respuesta al correo registrado</span>
                </span>
              </div>
            </div>
          </div>

          {/* Cuerpo del formulario */}
          <div className="p-4 sm:p-8 lg:p-10">
            {/* Alerta de éxito */}
            {enviado && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-sm text-[#065F46]">
                <CheckCircle2
                  size={20}
                  className="mt-0.5 shrink-0 text-[#059669]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-bold">¡Reporte enviado correctamente!</p>
                  <p className="mt-0.5 break-words text-xs">
                    Recibimos tu solicitud en{" "}
                    <span className="break-all font-semibold">
                      farmasync.soporte@gmail.com
                    </span>{" "}
                    y te responderemos al correo que registraste.
                  </p>
                </div>
              </div>
            )}

            {/* Alerta de error */}
            {error && (
              <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#991B1B]">
                <AlertCircle
                  size={20}
                  className="mt-0.5 shrink-0 text-[#DC2626]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-bold">No se pudo completar el envío</p>
                  <p className="mt-0.5 text-xs">{error}</p>
                </div>
              </div>
            )}

            {/* Formulario */}
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                <div className="min-w-0">
                  <label
                    htmlFor="nombre"
                    className="block text-xs font-bold text-[#142D60]"
                  >
                    Nombre completo *
                  </label>
                  <input
                    id="nombre"
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Camila Torres"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#C7DAF7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm text-[#142D60] outline-none transition-colors focus:border-[#0A3FA8] focus:bg-white"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="correo"
                    className="block text-xs font-bold text-[#142D60]"
                  >
                    Correo electrónico de contacto *
                  </label>
                  <input
                    id="correo"
                    type="email"
                    required
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="tucorreo@ejemplo.com"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#C7DAF7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm text-[#142D60] outline-none transition-colors focus:border-[#0A3FA8] focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
                <div className="min-w-0 sm:col-span-2">
                  <label
                    htmlFor="categoria"
                    className="block text-xs font-bold text-[#142D60]"
                  >
                    Tipo de inconveniente *
                  </label>
                  <select
                    id="categoria"
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#C7DAF7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm text-[#142D60] outline-none transition-colors focus:border-[#0A3FA8] focus:bg-white"
                  >
                    {CATEGORIAS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="codigoReserva"
                    className="block text-xs font-bold text-[#142D60]"
                  >
                    Código de reserva (opcional)
                  </label>
                  <input
                    id="codigoReserva"
                    type="text"
                    value={codigoReserva}
                    onChange={(e) =>
                      setCodigoReserva(e.target.value.toUpperCase())
                    }
                    placeholder="Ej. FS-8K7L"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#C7DAF7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm uppercase text-[#142D60] outline-none transition-colors focus:border-[#0A3FA8] focus:bg-white"
                  />
                </div>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="sede"
                  className="block text-xs font-bold text-[#142D60]"
                >
                  Sede de farmacia relacionada (opcional)
                </label>
                <select
                  id="sede"
                  value={sede}
                  onChange={(e) => setSede(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#C7DAF7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm text-[#142D60] outline-none transition-colors focus:border-[#0A3FA8] focus:bg-white"
                >
                  {SEDES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="descripcion"
                  className="block text-xs font-bold text-[#142D60]"
                >
                  Descripción detallada del problema *
                </label>
                <textarea
                  id="descripcion"
                  required
                  rows={4}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="Describe qué estabas intentando hacer, el medicamento o la fecha, y el mensaje o inconveniente que apareció..."
                  className="mt-1.5 w-full rounded-xl border border-[#C7DAF7] bg-[#F8FBFF] px-3.5 py-2.5 text-sm text-[#142D60] outline-none transition-colors focus:border-[#0A3FA8] focus:bg-white"
                />
              </div>

              <div className="flex flex-col gap-3 pt-2 lg:flex-row lg:items-center lg:justify-between">
                <button
                  type="submit"
                  disabled={enviando}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#081F5C] via-[#0A3FA8] to-[#0B67D8] px-5 py-3 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(10,63,168,0.28)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  <Send size={16} aria-hidden="true" />
                  <span>
                    {enviando ? "Enviando reporte..." : "Enviar reporte a soporte"}
                  </span>
                </button>

                <div className="flex flex-col gap-2 text-xs text-[#304B75] sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    type="button"
                    onClick={copiarCorreoSoporte}
                    className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#C7DAF7] bg-[#F5F9FF] px-3 py-2 font-semibold text-[#0A3FA8] transition-colors hover:bg-[#E8F1FF] sm:w-auto"
                  >
                    {copiado ? (
                      <>
                        <Check size={14} className="shrink-0" aria-hidden="true" />
                        <span>Correo copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} className="shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          Copiar farmasync.soporte@gmail.com
                        </span>
                      </>
                    )}
                  </button>

                  <a
                    href="https://mail.google.com/mail/?view=cm&fs=1&to=farmasync.soporte@gmail.com&su=Reporte%20de%20problema%20-%20FarmaSync"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#C7DAF7] bg-white px-3 py-2 font-semibold text-[#304B75] transition-colors hover:bg-[#F5F9FF] sm:w-auto"
                  >
                    <Mail size={14} className="shrink-0" aria-hidden="true" />
                    <span>Abrir en Gmail</span>
                  </a>
                </div>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}