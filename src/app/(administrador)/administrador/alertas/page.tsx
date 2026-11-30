import { redirect } from "next/navigation";
import { TriangleAlert } from "lucide-react";

import { getCurrentUserServer } from "@/lib/auth/get-current-user.server";
import { isAdministradorEps } from "@/features/auth/utils/role-redirect";

import AdminSectionHeader from "@/features/administrador/components/AdminSectionHeader";
import AlertasView from "@/features/administrador/components/AlertasView";

// =========================================================
// CONFIGURACIÓN DE LA PÁGINA
// =========================================================

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Alertas de stock | FarmaSync",
  description:
    "Consulta las alertas de desabastecimiento y disponibilidad de medicamentos por sede.",
};

// =========================================================
// PÁGINA DE ALERTAS DE STOCK
// =========================================================

export default async function AlertasPage() {

  // VALIDACIÓN DE AUTENTICACIÓN

  const usuario = await getCurrentUserServer();

  if (!usuario) {
    redirect("/login");
  }

  // VALIDACIÓN DEL ROL

  if (!isAdministradorEps(usuario)) {
    redirect("/dashboard");
  }

  // CONTENIDO DE LA PÁGINA

  return (
    <div
      className="
        mx-auto w-full max-w-[1800px]
        space-y-4
        p-4 sm:p-5 lg:p-6
      "
    >

      <AdminSectionHeader
        titulo="Alertas de stock"
        descripcion="Monitorea la disponibilidad de medicamentos, identifica alertas críticas y consulta las sedes afectadas por desabastecimiento."
        icono={TriangleAlert}
        etiqueta="Gestión administrativa"
      />

      <AlertasView />

    </div>
  );
}