import { useQuery } from "@tanstack/react-query";
import {
  buscarResumo,
  excluirRegistro,
  listarMeusPontos,
  listarRegistros,
  listarRegistrosDeHoje,
  registrarEntrada,
  registrarSaida,
  salvarRegistro
} from "@/services/pontosService";
import { hojeISO } from "@/lib/format";
import { useMutacao } from "./useMutacao";

// A chave de cache inclui os parâmetros: mudar página/filtro = nova consulta automaticamente.
export const useMeusPontos = (idFuncionario) =>
  useQuery({
    queryKey: ["pontos", "meus", idFuncionario],
    queryFn: () => listarMeusPontos(idFuncionario),
    enabled: Boolean(idFuncionario)
  });

export const useRegistros = (filtros) =>
  useQuery({
    queryKey: ["pontos", "admin", filtros],
    queryFn: () => listarRegistros(filtros),
    placeholderData: (anterior) => anterior // mantém a página antiga na tela enquanto carrega a nova
  });

export const useResumo = () => useQuery({ queryKey: ["resumo"], queryFn: () => buscarResumo(hojeISO()) });

export const useRegistrosDeHoje = () =>
  useQuery({ queryKey: ["pontos", "hoje"], queryFn: () => listarRegistrosDeHoje(hojeISO()) });

const AFETADOS = [["pontos"], ["resumo"]];

export const useRegistrarEntrada = () =>
  useMutacao({ mutationFn: registrarEntrada, invalidar: AFETADOS, sucesso: "Entrada registrada!" });

export const useRegistrarSaida = () =>
  useMutacao({ mutationFn: registrarSaida, invalidar: AFETADOS, sucesso: "Saída registrada!" });

export const useSalvarRegistro = () =>
  useMutacao({ mutationFn: salvarRegistro, invalidar: AFETADOS, sucesso: "Registro salvo." });

export const useExcluirRegistro = () =>
  useMutacao({ mutationFn: excluirRegistro, invalidar: [...AFETADOS, ["justificativas"]], sucesso: "Registro excluído." });
