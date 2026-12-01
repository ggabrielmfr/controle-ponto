import { RefreshCw } from "lucide-react";
import { Alert, EmptyState, LoadingState } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";
import { mensagemErro } from "@/lib/erros";

/**
 * Resolve os 3 estados visuais de uma consulta do TanStack Query em um só lugar:
 *   carregando → spinner | erro → alerta com "Tentar de novo" | vazio → mensagem | ok → children(dados)
 * Uso:
 *   <DadosConsulta consulta={useFuncionarios()} vazio={{ titulo: "Nenhum funcionário" }}>
 *     {(lista) => <Tabela itens={lista} />}
 *   </DadosConsulta>
 * "estaVazio" é opcional (para dados que não são array, ex.: { itens, total }).
 */
export function DadosConsulta({ consulta, vazio, estaVazio, children }) {
  if (consulta.isPending) return <LoadingState />;

  if (consulta.isError) {
    return (
      <div className="p-5">
        <Alert
          tom="perigo"
          titulo="Não foi possível carregar os dados"
          acao={
            <Button variante="secundaria" tamanho="sm" onClick={() => consulta.refetch()} carregando={consulta.isFetching}>
              {!consulta.isFetching && <RefreshCw className="size-4" aria-hidden />}
              Tentar de novo
            </Button>
          }
        >
          {mensagemErro(consulta.error)}
        </Alert>
      </div>
    );
  }

  const dados = consulta.data;
  const vazioAgora = estaVazio ? estaVazio(dados) : Array.isArray(dados) && dados.length === 0;
  if (vazioAgora && vazio) return <EmptyState {...vazio} />;

  return children(dados);
}
