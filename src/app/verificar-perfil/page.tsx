"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { apiClient } from "@/lib/api";

function VerificarPerfilContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [estado, setEstado] = useState<"cargando" | "exito" | "error">("cargando");
  const [mensaje, setMensaje] = useState("Verificando tus datos personales...");
  const ejecutadoRef = useRef(false);

  useEffect(() => {
    if (ejecutadoRef.current) return;
    ejecutadoRef.current = true;
    if (!token) {
      setEstado("error");
      setMensaje("El enlace de verificación no contiene un token válido.");
      return;
    }

    apiClient
      .get<{ message: string }>(`/users/verificar-perfil?token=${encodeURIComponent(token)}`)
      .then((res) => {
        setEstado("exito");
        setMensaje(
          res.data?.message ||
            "Tus datos personales fueron verificados y actualizados correctamente.",
        );
      })
      .catch((err: any) => {
        const msg =
          err?.response?.data?.message ||
          "El enlace de verificación expiró o ya fue utilizado.";
        setEstado("error");
        setMensaje(Array.isArray(msg) ? msg[0] : msg);
      });
  }, [token]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F9FF] p-4">
      <div className="w-full max-w-md rounded-[24px] border border-[#DCE4EF] bg-white p-6 text-center shadow-lg sm:p-8">
        {estado === "cargando" && (
          <>
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-[#0755D8]" />
            <h1 className="mt-4 text-xl font-extrabold text-[#14285B]">
              Confirmando tus datos
            </h1>
            <p className="mt-2 text-sm text-[#64748B]">{mensaje}</p>
          </>
        )}

        {estado === "exito" && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={32} />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-[#14285B]">
              ¡Datos verificados!
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              {mensaje}
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <Link
                href="/medicamentos"
                className="rounded-xl bg-[#0755D8] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0646B3]"
              >
                Ir a pedir medicamentos
              </Link>
              <Link
                href="/perfil"
                className="rounded-xl border border-[#DCE4EF] bg-white px-5 py-2.5 text-sm font-bold text-[#14285B] hover:bg-[#F8FAFC]"
              >
                Ver mi perfil
              </Link>
            </div>
          </>
        )}

        {estado === "error" && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <XCircle size={32} />
            </div>
            <h1 className="mt-4 text-xl font-extrabold text-[#14285B]">
              No se pudo verificar
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              {mensaje}
            </p>
            <Link
              href="/perfil"
              className="mt-6 inline-block rounded-xl bg-[#0755D8] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0646B3]"
            >
              Volver a Mi perfil
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function VerificarPerfilPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F5F9FF]">
          <Loader2 className="h-10 w-10 animate-spin text-[#0755D8]" />
        </div>
      }
    >
      <VerificarPerfilContent />
    </Suspense>
  );
}