import { redirect } from "next/navigation";
import { Building2 } from "lucide-react";

import { getCurrentUserServer } from "@/lib/auth/get-current-user.server";
import { isAdministradorEps } from "@/features/auth/utils/role-redirect";

import AdminSectionHeader from "@/features/administrador/components/AdminSectionHeader";
import SedesView from "@/features/administrador/components/SedesView";

// =========================================================
// CONFIGURACIÓN DE LA PÁGINA
// =========================================================

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sedes de farmacia | FarmaSync",
  description:
    "Consulta las sedes de farmacia registradas y los farmacéuticos asignados.",
};

// =========================================================
// PÁGINA DE SEDES DE FARMACIA
// =========================================================

export default async function SedesPage() {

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
        titulo="Sedes de farmacia"
        descripcion="Consulta las sedes de tu EPS, su estado operativo, ubicación y los farmacéuticos asignados."
        icono={Building2}
        etiqueta="Gestión administrativa"
      />

      <SedesView />

    </div>
  );
}