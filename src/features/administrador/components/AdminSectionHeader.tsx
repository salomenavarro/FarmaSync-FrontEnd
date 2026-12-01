import type { LucideIcon } from "lucide-react";
import { ShieldCheck } from "lucide-react";

import BannerWaves, {
  PAGE_BANNER_CLASS_NAME,
} from "@/components/layout/BannerWaves";

// =========================================================
// TIPOS
// =========================================================

type AdminSectionHeaderProps = {
  titulo: string;
  descripcion: string;
  icono: LucideIcon;
  etiqueta: string;
};

// =========================================================
// ENCABEZADO REUTILIZABLE DE SECCIONES ADMINISTRATIVAS
// =========================================================

export default function AdminSectionHeader({
  titulo,
  descripcion,
  icono: Icono,
  etiqueta,
}: AdminSectionHeaderProps) {
  return (
    <section
      className={PAGE_BANNER_CLASS_NAME}
    >
      {/* DECORACIONES DEL ENCABEZADO */}

      <BannerWaves />

      <div className="relative z-10 flex w-full items-center justify-between gap-5">

        {/* INFORMACIÓN PRINCIPAL */}

        <div className="min-w-0">

          {/* ETIQUETA SUPERIOR */}

          <div
            className="
              mb-3 inline-flex items-center gap-2
              rounded-full border border-white/20
              bg-white/10 px-3 py-1.5
            "
          >
            <ShieldCheck
              size={15}
              aria-hidden="true"
            />

            <span className="text-xs font-semibold">
              {etiqueta}
            </span>
          </div>

          {/* TÍTULO */}

          <h1
            className="
              text-[26px] font-extrabold
              tracking-tight
              sm:text-[30px]
            "
          >
            {titulo}
          </h1>

          {/* DESCRIPCIÓN */}

          <p
            className="
              mt-2 max-w-xl text-[13px]
              leading-relaxed text-[#E1EDFF]
              sm:text-sm
            "
          >
            {descripcion}
          </p>

        </div>

        {/* ICONO REPRESENTATIVO DE LA SECCIÓN */}

        <div
          aria-hidden="true"
          className="
            hidden h-24 w-24 shrink-0
            items-center justify-center
            rounded-[28px]
            border border-white/20
            bg-white/10
            backdrop-blur-sm
            sm:flex
            lg:h-28 lg:w-28
          "
        >
          <Icono
            size={48}
            strokeWidth={1.6}
            className="text-white"
          />
        </div>

      </div>
    </section>
  );
}