import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { reservasService } from "../services/reservas.service";
import { reservasKeys } from "./reservas.keys";

export interface SolicitarProrrogaInput {
  reservaId: number;
  horaRecogida: string;
}

export function useDisponibilidadProrroga(
  reservaId: number | null,
  enabled: boolean
) {
  return useQuery({
    queryKey: [...reservasKeys.all, "prorroga-disponibilidad", reservaId],
    queryFn: () =>
      reservasService.obtenerDisponibilidadProrroga(reservaId as number),
    enabled: Boolean(reservaId) && enabled,
    retry: false,
  });
}

export function useSolicitarProrroga() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ reservaId, horaRecogida }: SolicitarProrrogaInput) =>
      reservasService.solicitarProrroga(reservaId, horaRecogida),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: reservasKeys.all });
    },
  });
}