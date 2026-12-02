import { useMutation, useQueryClient } from "@tanstack/react-query";
import { catalogoService } from "../services/catalogo.service";
import { catalogoKeys } from "./catalogo.keys";

export interface ActivarAlertaStockParams {
  medicamentoId: string;
  sedeId?: number;
}

export function useActivarAlertaStock() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ medicamentoId, sedeId }: ActivarAlertaStockParams) =>
      catalogoService.activarAlertaStock(medicamentoId, sedeId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: catalogoKeys.alertas(),
        }),
        queryClient.invalidateQueries({
          queryKey: catalogoKeys.all,
        }),
      ]);
    },
  });
}