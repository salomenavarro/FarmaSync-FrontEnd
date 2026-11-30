import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import AuthBackground from "./AuthBackground";

// =========================================================
// TIPOS
// =========================================================

interface AuthLayoutProps {
  children: ReactNode;
}

// =========================================================
// LAYOUT DE AUTENTICACIÓN
// =========================================================

export default function AuthLayout({
  children,
}: AuthLayoutProps) {
  return (
    <div
      className="
        relative isolate flex min-h-dvh w-full
        flex-col overflow-x-hidden
        bg-[#F8FBFF]
      "
    >

      {/* FONDO COMPARTIDO */}

      <div className="absolute inset-0 -z-10">
        <AuthBackground />
      </div>

      {/* BOTÓN VOLVER AL INICIO */}

      <header
        className="
          relative z-20 w-full
          px-4 pt-5
          sm:px-8 sm:pt-6
          lg:px-12 lg:pt-8
        "
      >

        <Link
          href="/"
          className="
            inline-flex min-h-11 items-center
            gap-2.5 rounded-xl
            border border-[#D5E3F5]
            bg-white/90 px-4 py-2.5
            text-sm font-semibold
            text-[#14285B]
            shadow-[0_4px_14px_rgba(20,40,91,0.06)]
            backdrop-blur-sm
            transition-all duration-200
            hover:-translate-x-0.5
            hover:border-[#0755D8]/40
            hover:bg-[#F5F9FF]
            hover:text-[#0755D8]
            focus-visible:outline-2
            focus-visible:outline-offset-4
            focus-visible:outline-[#0755D8]
          "
        >

          <ArrowLeft
            className="h-[18px] w-[18px]"
            strokeWidth={2}
            aria-hidden="true"
          />

          <span>Volver al inicio</span>

        </Link>

      </header>

      {/* CONTENIDO DE AUTENTICACIÓN */}

      <main
        className="
          relative z-10 flex w-full flex-1
          items-center justify-center
          px-4 pb-8 pt-6
          sm:px-6 sm:pb-10 sm:pt-8
          lg:px-10 lg:pb-12
        "
      >

        {children}

      </main>

    </div>
  );
}