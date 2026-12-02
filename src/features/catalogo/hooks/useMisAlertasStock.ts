import { useQuery } from "@tanstack/react-query";
import { catalogoService } from "../services/catalogo.service";
import { catalogoKeys } from "./catalogo.keys";

export function useMisAlertasStock() {
  return useQuery({
    queryKey: catalogoKeys.alertas(),
    queryFn: () => catalogoService.obtenerMisAlertas(),
    staleTime: 30_000,
  });
}