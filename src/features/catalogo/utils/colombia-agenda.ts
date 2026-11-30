function calcularDomingoPascua(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
}

function trasladarALunesEmiliani(fechaUtc: Date): string {
  const dow = fechaUtc.getUTCDay();
  const diff = dow === 1 ? 0 : dow === 0 ? 1 : 8 - dow;
  return new Date(fechaUtc.getTime() + diff * 86_400_000).toISOString().slice(0, 10);
}

export function obtenerFestivosColombia(year: number): Set<string> {
  const festivos = new Set<string>();
  const pad = (n: number) => String(n).padStart(2, "0");
  const iso = (m: number, d: number) => `${year}-${pad(m)}-${pad(d)}`;

  [
    [1, 1],
    [5, 1],
    [7, 20],
    [8, 7],
    [12, 8],
    [12, 25],
  ].forEach(([m, d]) => festivos.add(iso(m, d)));

  [
    [1, 6],
    [3, 19],
    [6, 29],
    [8, 15],
    [10, 12],
    [11, 1],
    [11, 11],
  ].forEach(([m, d]) =>
    festivos.add(trasladarALunesEmiliani(new Date(Date.UTC(year, m - 1, d, 12))))
  );

  const pascua = calcularDomingoPascua(year);
  const sumarDiasIso = (dias: number) =>
    new Date(pascua.getTime() + dias * 86_400_000).toISOString().slice(0, 10);

  festivos.add(sumarDiasIso(-3)); // Jueves Santo
  festivos.add(sumarDiasIso(-2)); // Viernes Santo
  festivos.add(sumarDiasIso(43)); // Ascensión
  festivos.add(sumarDiasIso(64)); // Corpus Christi
  festivos.add(sumarDiasIso(71)); // Sagrado Corazón

  return festivos;
}

export function formatearHora12Colombia(hora24?: string | null): string {
  if (!hora24) return "7:00 a. m.";
  const match = hora24.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return hora24;
  const h24 = Number(match[1]);
  const mins = match[2];
  const sufijo = h24 >= 12 ? "p. m." : "a. m.";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins} ${sufijo}`;
}

export function obtenerHoyColombiaIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function esDiaHabilColombia(isoDate: string): {
  valido: boolean;
  motivo?: string;
} {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return { valido: false, motivo: "Fecha inválida." };
  }
  const [y, m, d] = isoDate.split("-").map(Number);
  const fechaUtc = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const dow = fechaUtc.getUTCDay(); // 0 = Dom, 6 = Sab

  if (dow === 0 || dow === 6) {
    return {
      valido: false,
      motivo: "Las reservas solo se permiten en días hábiles, de lunes a viernes.",
    };
  }

  const festivos = obtenerFestivosColombia(y);
  if (festivos.has(isoDate)) {
    return {
      valido: false,
      motivo: "No se permiten reservas en días festivos nacionales en Colombia.",
    };
  }

  return { valido: true };
}

export function generarFranjasHorarias(
  horaApertura?: string | null,
  horaCierre?: string | null,
  intervaloMinutos = 30
): Array<{ value: string; label: string }> {
  const parseMin = (raw: string | null | undefined, fallback: number) => {
    if (!raw) return fallback;
    const match = raw.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return fallback;
    return Number(match[1]) * 60 + Number(match[2]);
  };

  const inicio = parseMin(horaApertura, 7 * 60);
  const fin = parseMin(horaCierre, 16 * 60 + 30);
  const slots: Array<{ value: string; label: string }> = [];

  for (let mins = inicio; mins <= fin; mins += intervaloMinutos) {
    const h24 = Math.floor(mins / 60);
    const m = mins % 60;
    const value = `${String(h24).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    slots.push({ value, label: formatearHora12Colombia(value) });
  }

  return slots;
}

export function construirFechaRecogidaColombia(
  isoDate: string,
  hora24: string
): string {
  return `${isoDate}T${hora24}:00-05:00`;
}