export default function AuthBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* FONDO PRINCIPAL */}

      <div className="absolute inset-0 bg-gradient-to-br from-white via-[#F8FBFF] to-[#EAF3FD]" />

      {/* HALOS SUAVES */}

      <div className="absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-[#C7E0FA]/40 blur-[100px]" />

      <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-[#BBD9FA]/40 blur-[110px]" />

      {/* ONDAS SUPERIORES */}

      <svg
        className="absolute left-0 top-0 h-[100px] w-full sm:h-[150px]"
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 0H1440V45C1100 130 900 25 650 65C400 105 200 125 0 55V0Z"
          fill="#E3EFFC"
        />

        <path
          d="M0 0H1440V20C1150 90 950 10 680 40C400 75 200 90 0 30V0Z"
          fill="#D2E6FA"
          fillOpacity="0.7"
        />
      </svg>

      {/* ONDAS INFERIORES */}

      <svg
        className="absolute bottom-0 left-0 h-[130px] w-full sm:h-[200px]"
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 80C250 170 470 180 740 110C1000 40 1210 55 1440 110V240H0V80Z"
          fill="#E3EFFC"
        />

        <path
          d="M0 135C270 215 500 205 760 155C1040 100 1240 85 1440 145V240H0V135Z"
          fill="#D0E5FA"
        />

        <path
          d="M0 195C280 240 520 230 800 200C1070 165 1280 150 1440 190V240H0V195Z"
          fill="#BCD9F6"
          fillOpacity="0.55"
        />
      </svg>

      {/* CÍRCULOS DECORATIVOS */}

      <div className="absolute -left-24 top-[30%] h-56 w-56 rounded-full border-2 border-[#A7CCF5]/30" />

      <div className="absolute -right-28 top-[18%] h-72 w-72 rounded-full border-2 border-[#A7CCF5]/30" />

      {/* CRUCES MÉDICAS */}

      <svg
        className="absolute left-[8%] top-[23%] h-7 w-7 text-[#2496E8]/35 sm:h-9 sm:w-9"
        viewBox="0 0 32 32"
        fill="none"
      >
        <path
          d="M12 3H20V12H29V20H20V29H12V20H3V12H12V3Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>

      <svg
        className="absolute right-[7%] top-[40%] h-9 w-9 text-[#0755D8]/20 sm:h-11 sm:w-11"
        viewBox="0 0 32 32"
        fill="none"
      >
        <path
          d="M12 3H20V12H29V20H20V29H12V20H3V12H12V3Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>

      <svg
        className="absolute bottom-[20%] left-[15%] h-6 w-6 text-[#2496E8]/25"
        viewBox="0 0 32 32"
        fill="none"
      >
        <path
          d="M12 3H20V12H29V20H20V29H12V20H3V12H12V3Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>

      {/* PUNTOS DECORATIVOS */}

      <div className="absolute left-[5%] top-[60%] hidden grid-cols-4 gap-2 opacity-40 lg:grid">
        {Array.from({ length: 12 }).map((_, index) => (
          <span
            key={index}
            className="h-1.5 w-1.5 rounded-full bg-[#91BCEF]"
          />
        ))}
      </div>

      <div className="absolute bottom-[25%] right-[5%] hidden grid-cols-4 gap-2 opacity-40 lg:grid">
        {Array.from({ length: 12 }).map((_, index) => (
          <span
            key={index}
            className="h-1.5 w-1.5 rounded-full bg-[#91BCEF]"
          />
        ))}
      </div>
    </div>
  );
}