import { useQuery } from "@tanstack/react-query";
import { listarPerfis } from "@/services/authService";
import { buscarMeuFuncionario, listarFuncionarios, salvarFuncionario, excluirFuncionario } from "@/services/funcionariosService";
import { useMutacao } from "./useMutacao";

export const useFuncionarios = () => useQuery({ queryKey: ["funcionarios"], queryFn: listarFuncionarios });

// Usado pelo admin no formulário, para escolher a qual login o funcionário pertence.
export const usePerfis = () => useQuery({ queryKey: ["perfis"], queryFn: listarPerfis });

export const useMeuFuncionario = (userId) =>
  useQuery({
    queryKey: ["meu-funcionario", userId],
    queryFn: () => buscarMeuFuncionario(userId),
    enabled: Boolean(userId)
  });

const AFETADOS = [["funcionarios"], ["meu-funcionario"], ["resumo"]];

export const useSalvarFuncionario = () =>
  useMutacao({ mutationFn: salvarFuncionario, invalidar: AFETADOS, sucesso: "Funcionário salvo." });

export const useExcluirFuncionario = () =>
  useMutacao({ mutationFn: excluirFuncionario, invalidar: AFETADOS, sucesso: "Funcionário excluído." });
