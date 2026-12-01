import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

type ReportePayload = {
  nombre?: string;
  correo?: string;
  categoria?: string;
  codigoReserva?: string;
  sede?: string;
  descripcion?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ReportePayload;

    const nombre = body.nombre?.trim() || "";
    const correo = body.correo?.trim() || "";
    const categoria = body.categoria?.trim() || "General";
    const codigoReserva = body.codigoReserva?.trim() || "No aplica";
    const sede = body.sede?.trim() || "No especificada";
    const descripcion = body.descripcion?.trim() || "";

    if (!nombre || !correo || !descripcion) {
      return NextResponse.json(
        { error: "Completa tu nombre, correo electrónico y la descripción del problema." },
        { status: 400 }
      );
    }

    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || "2525");
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.SMTP_FROM || "farmasync.soporte@gmail.com";

    if (!host || !user || !pass) {
      return NextResponse.json(
        { error: "El servicio de envío de correo no está configurado en este entorno." },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"Soporte FarmaSync" <${from}>`,
      to: "farmasync.soporte@gmail.com",
      replyTo: correo,
      subject: `[FarmaSync Soporte] ${categoria} — ${codigoReserva}`,
      text: [
        "Nuevo reporte recibido desde FarmaSync",
        "----------------------------------------",
        `Nombre: ${nombre}`,
        `Correo de contacto: ${correo}`,
        `Categoría: ${categoria}`,
        `Código de reserva: ${codigoReserva}`,
        `Sede: ${sede}`,
        "",
        "Descripción del problema:",
        descripcion,
      ].join("\n"),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Error enviando reporte de soporte:", error);
    return NextResponse.json(
      { error: "No fue posible enviar el reporte en este momento." },
      { status: 500 }
    );
  }
}