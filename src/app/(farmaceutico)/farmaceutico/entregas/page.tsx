import EntregasView from "@/features/entregas-farmaceutico/components/EntregasView";

interface FarmaceuticoEntregasPageProps {
  searchParams?: Promise<{
    codigo?: string;
  }>;
}

export default async function FarmaceuticoEntregasPage({
  searchParams,
}: FarmaceuticoEntregasPageProps) {
  const resolvedParams = searchParams ? await searchParams : undefined;
  const codigoInicial = resolvedParams?.codigo ?? "";

  return <EntregasView codigoInicial={codigoInicial} />;
}