"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Inter } from "next/font/google";
import { useState } from "react";

import {
  Boxes,
  ClipboardList,
  Home,
  Package,
  User,
  Menu,
  X,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import LogoutButton from "@/features/auth/components/LogoutButton";
import SidebarWaves from "@/components/layout/SidebarWaves";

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

// =========================================================
// NAVEGACIÓN
// =========================================================

const MAIN_NAV: NavItem[] = [
  {
    href: "/farmaceutico/dashboard",
    label: "Inicio",
    icon: Home,
  },
  {
    href: "/farmaceutico/solicitudes",
    label: "Solicitudes",
    icon: ClipboardList,
  },
  {
    href: "/farmaceutico/entregas",
    label: "Entregas",
    icon: Package,
  },
  {
    href: "/farmaceutico/inventario",
    label: "Inventario",
    icon: Boxes,
  },
];

// =========================================================
// ESTILOS
// =========================================================

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

const NAV_LINK = `flex w-full items-center gap-3 rounded-xl px-4 py-3 text-base font-semibold leading-snug transition-colors ${FOCUS}`;

const isActive = (pathname: string, href: string) =>
  href === "/farmaceutico/dashboard"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);

const classesItem = (active: boolean) =>
  active
    ? "bg-gradient-to-r from-[#0755D8] to-[#0876E9] text-white shadow-[0_8px_20px_rgba(5,91,210,0.35)]"
    : "text-white/90 hover:bg-white/10";

// =========================================================
// LOGO
// =========================================================

function Logo() {
  return (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white">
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
// SIDEBAR (ESCRITORIO)
// =========================================================

function Sidebar({ name }: { name: string }) {
  const pathname = usePathname();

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
        href="/farmaceutico/dashboard"
        className={`mb-4 flex shrink-0 items-center gap-3 rounded-full px-1 py-1 ${FOCUS}`}
      >
        <Logo />
      </Link>

      {/* IDENTIFICACIÓN DEL PANEL */}

      <div className="mb-4 shrink-0 rounded-2xl border border-white/10 bg-white/10 px-4 py-3">
        <p
          className={`${titleFont.className} text-base font-extrabold`}
        >
          Panel farmacéutico
        </p>

        <p className="mt-0.5 text-sm text-[#C3D4F7]">
          Gestión de farmacia
        </p>
      </div>

      {/* MENÚ DE NAVEGACIÓN */}

      <nav
        aria-label="Panel farmacéutico"
        className="
          min-h-0 flex-1
          overflow-y-auto
          overscroll-contain
          pr-1
          [scrollbar-width:thin]
          [scrollbar-color:#2A4A9A_transparent]
        "
      >
        <ul className="flex flex-col gap-1">
          {MAIN_NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);

            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`${NAV_LINK} ${classesItem(active)}`}
                >
                  <Icon
                    size={22}
                    className="shrink-0"
                    aria-hidden="true"
                  />

                  <span>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* SECCIÓN INFERIOR */}

      <div className="mt-3 shrink-0 border-t border-white/15 pt-3">
        <div className="flex items-center gap-3 px-2">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0876E9]"
          >
            <User size={22} />
          </span>

          <span className="min-w-0 leading-tight">
            <span className="block truncate text-base font-extrabold">
              {name}
            </span>

            <span className="block text-sm text-[#C3D4F7]">
              Farmacéutico
            </span>
          </span>
        </div>

        {/* COMPONENTE REUTILIZABLE DE CIERRE DE SESIÓN */}

        <LogoutButton
          iconSize={22}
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
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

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
          href="/farmaceutico/dashboard"
          onClick={() => setOpen(false)}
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
          aria-controls="farmaceutico-mobile-navigation"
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
        id="farmaceutico-mobile-navigation"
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
            Panel farmacéutico
          </p>

          <p className="mt-0.5 text-sm text-[#C3D4F7]">
            Gestión de farmacia
          </p>
        </div>

        {/* MENÚ DE NAVEGACIÓN */}

        <nav aria-label="Navegación móvil del farmacéutico">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-blue-200/80">
            Menú principal
          </p>

          <ul className="flex flex-col gap-1">
            {MAIN_NAV.map(({ href, label, icon: Icon }) => {
              const active = isActive(pathname, href);

              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`${NAV_LINK} ${classesItem(active)}`}
                  >
                    <Icon
                      size={22}
                      className="shrink-0"
                      aria-hidden="true"
                    />

                    <span>{label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* PERFIL DEL FARMACÉUTICO */}

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.07] p-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0876E9]"
          >
            <User size={22} />
          </span>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {name}
            </p>

            <p className="mt-0.5 text-xs text-blue-200">
              Farmacéutico
            </p>
          </div>
        </div>

        {/* COMPONENTE REUTILIZABLE DE CIERRE DE SESIÓN */}

        <LogoutButton
          iconSize={22}
          className={`${NAV_LINK} text-white hover:bg-white/10`}
        />
      </div>
    </header>
  );
}

// =========================================================
// FARMACEUTICO SHELL
// =========================================================

export default function FarmaceuticoShell({
  usuario,
  children,
}: {
  usuario: {
    nombreCompleto: string;
  };
  children: ReactNode;
}) {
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