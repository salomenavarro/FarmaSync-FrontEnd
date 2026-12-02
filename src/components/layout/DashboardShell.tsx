"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Inter } from "next/font/google";
import { useState } from "react";

import {
  Bell,
  CalendarDays,
  Headphones,
  Home,
  Pill,
  Search,
  User,
  UsersRound,
  Menu,
  X,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import LogoutButton from "@/features/auth/components/LogoutButton";
import SidebarWaves from "@/components/layout/SidebarWaves";
import { construirUrlSoporteWhatsApp } from "@/lib/soporte-whatsapp";

// =========================================================
// FUENTE
// =========================================================

const titleFont = Inter({
  subsets: ["latin"],
  weight: ["700", "800"],
});

// =========================================================
// TIPOS
// =========================================================

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

type DashboardShellProps = {
  usuario: {
    nombreCompleto: string;
  };
  children: ReactNode;
};

// =========================================================
// NAVEGACIÓN DEL PACIENTE
// =========================================================

const MAIN_NAV: NavItem[] = [
  {
    href: "/dashboard",
    label: "Inicio",
    icon: Home,
  },
  {
    href: "/medicamentos",
    label: "Buscar medicamentos",
    icon: Search,
  },
  {
    href: "/reservas",
    label: "Mis reservas",
    icon: CalendarDays,
  },
  {
    href: "/medicamentos?vista=guardados",
    label: "Mis medicamentos",
    icon: Pill,
  },
  {
    href: "/notificaciones",
    label: "Notificaciones",
    icon: Bell,
  },
  {
    href: "/dashboard/grupo-familiar",
    label: "Mi Grupo Familiar",
    icon: UsersRound,
  },
];

// =========================================================
// NAVEGACIÓN DE CUENTA
// =========================================================

const ACCOUNT_NAV: NavItem[] = [
  {
    href: "/perfil",
    label: "Mi perfil",
    icon: User,
  },
];

// =========================================================
// ESTILOS
// =========================================================

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const NAV_LINK = `
  flex w-full items-center gap-3
  rounded-xl px-4 py-2.5
  text-[0.9375rem] font-semibold
  leading-snug transition-colors
  ${FOCUS}
`;

const ACTIVE_STYLE =
  "bg-gradient-to-r from-[#0755D8] to-[#0876E9] text-white shadow-[0_8px_20px_rgba(5,91,210,0.35)]";

const INACTIVE_STYLE =
  "text-white/90 hover:bg-white/10";

// =========================================================
// LOGO
// =========================================================

function Logo() {
  return (
    <>
      <span
        className="
          flex h-10 w-10 shrink-0
          items-center justify-center
          rounded-full bg-white
        "
      >
        <Image
          src="/images/logoficial.png"
          alt=""
          width={40}
          height={40}
          className="h-9 w-9 rounded-full object-contain"
        />
      </span>

      <span
        className={`${titleFont.className} text-2xl font-extrabold text-white`}
      >
        FarmaSync
      </span>
    </>
  );
}

// =========================================================
// IDENTIFICAR LA RUTA ACTIVA
// =========================================================

function useActiveNavigation() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const isActive = (href: string) => {
    const [targetPath, targetQuery] = href.split("?");

    if (targetQuery) {
      const targetParams = new URLSearchParams(targetQuery);

      if (pathname !== targetPath) {
        return false;
      }

      return Array.from(targetParams.entries()).every(
        ([key, value]) => searchParams.get(key) === value
      );
    }

    if (targetPath === "/dashboard") {
      return pathname === targetPath;
    }

    const hasSpecificActiveLink = [
      ...MAIN_NAV,
      ...ACCOUNT_NAV,
    ].some((item) => {
      if (!item.href.startsWith(`${targetPath}?`)) {
        return false;
      }

      const query = item.href.split("?")[1];
      const params = new URLSearchParams(query);

      return (
        pathname === targetPath &&
        Array.from(params.entries()).every(
          ([key, value]) => searchParams.get(key) === value
        )
      );
    });

    return (
      !hasSpecificActiveLink &&
      (pathname === targetPath ||
        pathname.startsWith(`${targetPath}/`))
    );
  };

  return { isActive };
}

// =========================================================
// ELEMENTOS DEL MENÚ
// =========================================================

function NavigationItems({
  items,
  onNavigate,
}: {
  items: NavItem[];
  onNavigate?: () => void;
}) {
  const { isActive } = useActiveNavigation();

  return (
    <ul className="flex flex-col gap-1">
      {items.map(({ href, label, icon: Icon }) => {
        const active = isActive(href);

        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`${NAV_LINK} ${
                active ? ACTIVE_STYLE : INACTIVE_STYLE
              }`}
            >
              <Icon
                size={20}
                className="shrink-0"
                aria-hidden="true"
              />

              <span>{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

// =========================================================
// TARJETA DE AYUDA
// =========================================================

function HelpCard({
  nombrePaciente,
  onNavigate,
}: {
  nombrePaciente?: string;
  onNavigate?: () => void;
}) {
  const urlSoporte = construirUrlSoporteWhatsApp({ nombrePaciente });
  const esEnlaceExterno = urlSoporte.startsWith("https://");

  return (
    <div
      className="
        rounded-[20px]
        border border-white/15
        bg-white/10 px-3 py-3
        text-center
      "
    >
      <span
        aria-hidden="true"
        className="
          mx-auto flex h-10 w-10
          items-center justify-center
          rounded-full bg-white/15
          text-white
        "
      >
        <Headphones size={21} />
      </span>

      <p
        className={`${titleFont.className} mt-2 text-sm font-extrabold text-white`}
      >
        ¿Necesitas ayuda?
      </p>

      <p className="mt-1 text-xs text-[#C3D4F7]">
        Estamos aquí para ayudarte.
      </p>

      {esEnlaceExterno ? (
        <a
          href={urlSoporte}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onNavigate}
          className={`
            mt-3 flex w-full
            items-center justify-center
            rounded-full
            bg-white px-3 py-2
            text-xs font-bold
            text-[#0755D8]
            transition hover:bg-[#E5F1FF]
            ${FOCUS}
          `}
        >
          Contactar soporte
        </a>
      ) : (
        <Link
          href={urlSoporte}
          onClick={onNavigate}
          className={`
            mt-3 flex w-full
            items-center justify-center
            rounded-full
            bg-white px-3 py-2
            text-xs font-bold
            text-[#0755D8]
            transition hover:bg-[#E5F1FF]
            ${FOCUS}
          `}
        >
          Contactar soporte
        </Link>
      )}
    </div>
  );
}

// =========================================================
// SIDEBAR ESCRITORIO
// =========================================================

function Sidebar({ name }: { name: string }) {
  return (
    <aside
      className="
        sticky top-0 isolate
        hidden h-dvh w-[260px]
        shrink-0 flex-col
        overflow-hidden
        bg-gradient-to-b
        from-[#0B1F5C] to-[#0F2A75]
        px-4 pb-3 pt-4
        text-white
        lg:flex
      "
    >
      {/* ONDAS Y CÍRCULOS DECORATIVOS */}

      <SidebarWaves />

      {/* LOGO */}

      <Link
        href="/dashboard"
        className={`mb-4 flex shrink-0 items-center gap-3 rounded-full px-1 py-1 ${FOCUS}`}
      >
        <Logo />
      </Link>

      {/* IDENTIFICACIÓN */}

      <div className="mb-4 shrink-0 rounded-2xl border border-white/10 bg-white/10 px-4 py-3">
        <p
          className={`${titleFont.className} text-base font-extrabold`}
        >
          Panel del paciente
        </p>

        <p className="mt-0.5 text-sm text-[#C3D4F7]">
          Gestión de medicamentos
        </p>
      </div>

      {/* NAVEGACIÓN */}

      <nav
        aria-label="Navegación del paciente"
        className="
          min-h-0 flex-1
          overflow-y-auto
          overscroll-contain
          pr-1
          [scrollbar-width:thin]
          [scrollbar-color:#2A4A9A_transparent]
        "
      >
        <NavigationItems items={MAIN_NAV} />

        {/* CUENTA */}

        <p className="mb-2 mt-4 flex items-center gap-3 px-4 text-xs font-bold text-[#C3D4F7]">
          Cuenta

          <span
            aria-hidden="true"
            className="h-px flex-1 bg-white/20"
          />
        </p>

        <NavigationItems items={ACCOUNT_NAV} />
      </nav>

      {/* SECCIÓN INFERIOR */}

      <div className="mt-3 shrink-0 border-t border-white/15 pt-3">
        <HelpCard nombrePaciente={name} />

        {/* USUARIO */}

        <div className="mt-3 flex items-center gap-3 px-2">
          <span
            aria-hidden="true"
            className="
              flex h-10 w-10 shrink-0
              items-center justify-center
              rounded-full bg-[#0876E9]
            "
          >
            <User size={21} />
          </span>

          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-extrabold">
              {name}
            </span>

            <span className="block text-xs text-[#C3D4F7]">
              Paciente
            </span>
          </span>
        </div>

        {/* CIERRE DE SESIÓN */}

        <LogoutButton
          iconSize={20}
          className={`${NAV_LINK} mt-2 text-white hover:bg-white/10`}
        />
      </div>
    </aside>
  );
}

// =========================================================
// MENÚ RESPONSIVE (CELULAR Y TABLET)
// =========================================================

function MobileBar({ name }: { name: string }) {
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  return (
    <header
      className="
        sticky top-0 z-40
        bg-[#0B1F5C]
        text-white shadow-md
        lg:hidden
      "
    >
      {/* ENCABEZADO MÓVIL */}

      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/dashboard"
          onClick={closeMenu}
          className={`flex items-center gap-3 rounded-full ${FOCUS}`}
        >
          <Logo />
        </Link>

        {/* BOTÓN DEL MENÚ HAMBURGUESA */}

        <button
          type="button"
          onClick={() => setOpen((previous) => !previous)}
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          aria-controls="patient-mobile-navigation"
          className={`rounded-xl p-2 hover:bg-white/10 ${FOCUS}`}
        >
          {open ? (
            <X size={25} aria-hidden="true" />
          ) : (
            <Menu size={25} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* MENÚ DESPLEGABLE */}

      <div
        id="patient-mobile-navigation"
        hidden={!open}
        className="
          max-h-[80dvh]
          space-y-5
          overflow-y-auto
          overscroll-contain
          border-t border-white/10
          px-4 pb-5 pt-4
        "
      >
        {/* IDENTIFICACIÓN DEL PANEL */}

        <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-3">
          <p
            className={`${titleFont.className} text-base font-extrabold`}
          >
            Panel del paciente
          </p>

          <p className="mt-0.5 text-sm text-[#C3D4F7]">
            Gestión de medicamentos
          </p>
        </div>

        {/* MENÚ DE NAVEGACIÓN */}

        <nav aria-label="Navegación móvil del paciente">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-blue-200/80">
            Menú principal
          </p>

          <NavigationItems
            items={MAIN_NAV}
            onNavigate={closeMenu}
          />

          {/* NAVEGACIÓN DE CUENTA */}

          <p className="mb-2 mt-4 flex items-center gap-3 px-4 text-xs font-bold text-[#C3D4F7]">
            Cuenta

            <span
              aria-hidden="true"
              className="h-px flex-1 bg-white/20"
            />
          </p>

          <NavigationItems
            items={ACCOUNT_NAV}
            onNavigate={closeMenu}
          />
        </nav>

        {/* TARJETA DE SOPORTE */}

        <HelpCard nombrePaciente={name} onNavigate={closeMenu} />

        {/* PERFIL DEL PACIENTE */}

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.07] p-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0876E9]"
          >
            <User size={21} />
          </span>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {name}
            </p>

            <p className="mt-0.5 text-xs text-blue-200">
              Paciente
            </p>
          </div>
        </div>

        {/* CIERRE DE SESIÓN */}

        <LogoutButton
          iconSize={20}
          className={`${NAV_LINK} text-white hover:bg-white/10`}
        />
      </div>
    </header>
  );
}

// =========================================================
// DASHBOARD SHELL
// =========================================================

export default function DashboardShell({
  usuario,
  children,
}: DashboardShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-[#F5F9FF] text-[#14285B] lg:flex-row">

      {/* MENÚ MÓVIL */}

      <MobileBar name={usuario.nombreCompleto} />

      {/* MENÚ LATERAL DE ESCRITORIO */}

      <Sidebar name={usuario.nombreCompleto} />

      {/* CONTENIDO PRINCIPAL */}

      <main className="min-w-0 flex-1">
        {children}
      </main>
    </div>
  );
}