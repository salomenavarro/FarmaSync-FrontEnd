import Image from "next/image";

type DashboardLoadingScreenProps = {
  mensaje?: string;
  submensaje?: string;
};

export default function DashboardLoadingScreen({
  mensaje = "Cargando panel...",
  submensaje = "Preparando tu espacio de trabajo en FarmaSync",
}: DashboardLoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#EAF4FF] via-[#F4F9FF] to-[#DFEEFF] px-4 text-center text-[#14285B]"
    >
      {/* Halos suaves de fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#6CB7FF]/25 blur-[100px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-[#08BDF2]/20 blur-[100px]"
      />

      <div className="relative flex flex-col items-center rounded-3xl border border-[#CFE2FA] bg-white/90 px-8 py-9 shadow-[0_14px_40px_rgba(15,42,117,0.08)] backdrop-blur-sm sm:px-12">
        {/* Logo + anillo giratorio */}
        <div className="relative flex h-20 w-20 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#DCEBFF] border-t-[#0A3FA8]"
          />
          <Image
            src="/images/logoficial.png"
            alt="FarmaSync"
            width={44}
            height={44}
            priority
            className="h-11 w-11 object-contain"
          />
        </div>

        <p className="mt-5 text-base font-extrabold tracking-tight text-[#14285B] sm:text-lg">
          {mensaje}
        </p>

        <p className="mt-1 max-w-xs text-xs font-medium text-[#526582] sm:text-sm">
          {submensaje}
        </p>

        {/* Barra de progreso indeterminada */}
        <div
          aria-hidden="true"
          className="mt-5 h-1.5 w-44 overflow-hidden rounded-full bg-[#DCEBFF]"
        >
          <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-[#081F5C] via-[#0A3FA8] to-[#0B67D8]" />
        </div>
      </div>
    </div>
  );
}