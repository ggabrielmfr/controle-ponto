import { useQuery } from "@tanstack/react-query";
import { listarDepartamentos, salvarDepartamento, excluirDepartamento } from "@/services/departamentosService";
import { useMutacao } from "./useMutacao";

export const useDepartamentos = () => useQuery({ queryKey: ["departamentos"], queryFn: listarDepartamentos });

// Funcionários mostram o nome do departamento, então também precisam ser rebuscados.
const AFETADOS = [["departamentos"], ["funcionarios"]];

export const useSalvarDepartamento = () =>
  useMutacao({ mutationFn: salvarDepartamento, invalidar: AFETADOS, sucesso: "Departamento salvo." });

export const useExcluirDepartamento = () =>
  useMutacao({ mutationFn: excluirDepartamento, invalidar: AFETADOS, sucesso: "Departamento excluído." });
