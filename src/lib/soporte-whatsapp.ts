const NUMERO_SOPORTE = (process.env.NEXT_PUBLIC_SOPORTE_WHATSAPP ?? "").replace(
  /\D/g,
  "",
);

export function construirUrlSoporteWhatsApp(params?: {
  nombrePaciente?: string;
  correoPaciente?: string;
  mensajePersonalizado?: string;
}): string {
  const saludo = params?.nombrePaciente?.trim()
    ? `Hola, soy ${params.nombrePaciente.trim()}.`
    : "Hola.";
  const contacto = params?.correoPaciente?.trim()
    ? ` Mi correo es ${params.correoPaciente.trim()}.`
    : "";

  const mensaje =
    params?.mensajePersonalizado?.trim() ||
    `${saludo}${contacto} Necesito ayuda con mi cuenta o una reserva en FarmaSync.`;

  if (!NUMERO_SOPORTE) {
    return "/reportar-problema";
  }

  return `https://wa.me/${NUMERO_SOPORTE}?text=${encodeURIComponent(mensaje)}`;
}