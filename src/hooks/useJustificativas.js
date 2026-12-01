import { useQuery } from "@tanstack/react-query";
import {
  avaliarJustificativa,
  criarJustificativa,
  excluirJustificativa,
  listarJustificativas
} from "@/services/justificativasService";
import { useMutacao } from "./useMutacao";

export const useJustificativas = (status) =>
  useQuery({ queryKey: ["justificativas", status ?? "todas"], queryFn: () => listarJustificativas(status) });

// Aprovar muda também o status do registro (trigger no banco) → rebuscar pontos e resumo.
const AFETADOS = [["justificativas"], ["pontos"], ["resumo"]];

export const useCriarJustificativa = () =>
  useMutacao({ mutationFn: criarJustificativa, invalidar: AFETADOS, sucesso: "Justificativa enviada para análise." });

export const useAvaliarJustificativa = () =>
  useMutacao({ mutationFn: avaliarJustificativa, invalidar: AFETADOS, sucesso: "Justificativa avaliada." });

export const useExcluirJustificativa = () =>
  useMutacao({ mutationFn: excluirJustificativa, invalidar: AFETADOS, sucesso: "Justificativa cancelada." });
