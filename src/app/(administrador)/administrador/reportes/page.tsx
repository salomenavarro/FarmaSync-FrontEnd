import { redirect } from "next/navigation";

import { ChartNoAxesCombined } from "lucide-react";

import { getCurrentUserServer } from "@/lib/auth/get-current-user.server";

import { isAdministradorEps } from "@/features/auth/utils/role-redirect";

import AdminSectionHeader from "@/features/administrador/components/AdminSectionHeader";

import ReportesView from "@/features/administrador/components/ReportesView";

// =========================================================
// CONFIGURACIÓN DE LA PÁGINA
// =========================================================

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Reportes e indicadores | FarmaSync",
  description:
    "Consulta, analiza y exporta los indicadores de gestión de tu EPS.",
};

// =========================================================
// PÁGINA DE REPORTES E INDICADORES
// =========================================================

export default async function ReportesPage() {

  // =======================================================
  // VALIDACIÓN DE AUTENTICACIÓN Y ROL
  // =======================================================

  const usuario = await getCurrentUserServer();

  if (!usuario) {
    redirect("/login");
  }

  if (!isAdministradorEps(usuario)) {
    redirect("/dashboard");
  }

  // =======================================================
  // CONTENIDO DE LA PÁGINA
  // =======================================================

  return (
    <div
      className="
        mx-auto w-full max-w-[1800px]
        space-y-4 p-4 sm:p-5 lg:p-6
      "
    >

      <AdminSectionHeader
        titulo="Reportes e indicadores"
        descripcion="Consulta, analiza y exporta los indicadores de tu EPS, monitorea la demanda de medicamentos y evalúa la efectividad de las reservas."
        icono={ChartNoAxesCombined}
        etiqueta="Gestión administrativa"
      />

      <ReportesView />

    </div>
  );
}