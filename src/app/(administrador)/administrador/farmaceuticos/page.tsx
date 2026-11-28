import { redirect } from "next/navigation";
import { UsersRound } from "lucide-react";

import { getCurrentUserServer } from "@/lib/auth/get-current-user.server";
import { isAdministradorEps } from "@/features/auth/utils/role-redirect";

import AdminSectionHeader from "@/features/administrador/components/AdminSectionHeader";
import FarmaceuticosView from "@/features/administrador/components/FarmaceuticosView";

// =========================================================
// CONFIGURACIÓN DE LA PÁGINA
// =========================================================

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Gestión de farmacéuticos | FarmaSync",
  description:
    "Administra los farmacéuticos registrados y sus sedes asignadas.",
};

// =========================================================
// PÁGINA DE FARMACÉUTICOS
// =========================================================

export default async function FarmaceuticosPage() {

  // =======================================================
  // VALIDACIÓN DE SESIÓN Y ROL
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
    <div className="mx-auto w-full max-w-[1800px] space-y-4 p-4 sm:p-5 lg:p-6">

      {/* ENCABEZADO */}

      <AdminSectionHeader
        titulo="Gestión de farmacéuticos"
        descripcion="Administra los farmacéuticos de tu EPS, consulta sus estados y gestiona la asignación de sedes."
        icono={UsersRound}
        etiqueta="Gestión administrativa"
      />

      {/* CONTENIDO PRINCIPAL */}

      <FarmaceuticosView />

    </div>
  );
}