import { getCurrentUserServer } from "@/lib/auth/get-current-user.server";
import { generarNotificacionesMock } from "@/features/notificaciones/data/notificacionesMock";
import PacienteDashboardSync from "@/features/reservas/components/PacienteDashboardSync";

// =========================================
// DASHBOARD DEL PACIENTE
// =========================================

export default async function DashboardHomePage() {
  const usuario = await getCurrentUserServer();

  const primerNombre =
    usuario?.nombreCompleto.trim().split(/\s+/)[0] ?? "";

  const fechaInicial = Date.now();
  const notificaciones = generarNotificacionesMock(fechaInicial);

  return (
    <PacienteDashboardSync
      nombre={primerNombre}
      notificaciones={notificaciones}
      fechaInicial={fechaInicial}
    />
  );
}