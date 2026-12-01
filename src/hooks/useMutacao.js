import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui/Toast";
import { mensagemErro } from "@/lib/erros";

/**
 * useMutation com o que se repete em toda escrita:
 *  - sucesso → invalida as consultas afetadas (o TanStack Query rebusca) + toast verde
 *  - erro    → toast vermelho com mensagem em português
 * "invalidar" = lista de chaves de cache, ex.: [["funcionarios"], ["resumo"]].
 */
export function useMutacao({ mutationFn, invalidar = [], sucesso }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      invalidar.forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
      if (sucesso) toast.sucesso(sucesso);
    },
    onError: (erro) => toast.erro(mensagemErro(erro))
  });
}
