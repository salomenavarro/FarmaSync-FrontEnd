import { UserRound, ShieldCheck } from "lucide-react";
import BannerWaves, {
  PAGE_BANNER_CLASS_NAME,
} from "@/components/layout/BannerWaves";

export default function PerfilHeader() {
  return (
    <section className={PAGE_BANNER_CLASS_NAME}>
      <BannerWaves />

      {/* Contenido del encabezado */}

      <div className="relative flex w-full items-center justify-between gap-5">
        <div className="min-w-0">

          {/* Etiqueta superior */}

          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1">
            <UserRound size={15} aria-hidden="true" />

            <span className="text-xs font-semibold">
              FarmaSync · Tu cuenta
            </span>
          </div>

          {/* Título */}

          <h1 className="text-[26px] font-extrabold tracking-tight sm:text-[30px]">
            Mi perfil
          </h1>

          {/* Descripción */}

          <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-[#E1EDFF] sm:text-sm">
            Administra tu información personal y configura
            la seguridad de tu cuenta desde un solo lugar.
          </p>
        </div>

        {/* Elemento decorativo */}

        <div
          aria-hidden="true"
          className="relative mr-5 hidden h-24 w-24 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 lg:flex"
        >
          <div className="absolute inset-2 rounded-full border border-white/15" />

          <ShieldCheck
            size={44}
            strokeWidth={1.5}
            className="text-white"
          />
        </div>
      </div>
    </section>
  );
}