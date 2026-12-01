import { useState } from "react";
import { LogIn, LogOut, FilePlus2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Alert, LoadingState } from "@/components/ui/States";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { Relogio } from "@/components/Relogio";
import { StatusBadge } from "@/components/StatusBadge";
import { DadosConsulta } from "@/components/DadosConsulta";
import { JustificativaForm } from "@/components/JustificativaForm";
import { useAuth } from "@/contexts/AuthContext";
import { useMeuFuncionario } from "@/hooks/useFuncionarios";
import { useMeusPontos, useRegistrarEntrada, useRegistrarSaida } from "@/hooks/usePontos";
import { useCriarJustificativa } from "@/hooks/useJustificativas";
import { diaDaSemana, formatarData, formatarHora, hojeISO, horasTrabalhadas } from "@/lib/format";
import { mensagemErro } from "@/lib/erros";

// Botão "Justificar" ou selo da justificativa já enviada.
function AcaoJustificar({ registro, onJustificar }) {
  const pendente = registro.justificativas?.some((j) => j.status === "pendente");
  if (pendente) return <StatusBadge status="pendente" />;
  if (registro.status === "justificado") return null;
  return (
    <Button variante="fantasma" tamanho="sm" onClick={() => onJustificar(registro)}>
      <FilePlus2 className="size-4" aria-hidden />
      Justificar
    </Button>
  );
}

export function MeuPontoPage() {
  const { usuario, perfil } = useAuth();
  const funcionario = useMeuFuncionario(usuario.id);
  const idFuncionario = funcionario.data?.id_funcionario;
  const pontos = useMeusPontos(idFuncionario);
  const entrada = useRegistrarEntrada();
  const saida = useRegistrarSaida();
  const justificativa = useCriarJustificativa();
  const [justificando, setJustificando] = useState(null); // registro que está sendo justificado

  const hoje = pontos.data?.find((r) => r.data === hojeISO());
  const dataLonga = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "America/Sao_Paulo" });

  // ---- Estados da busca do funcionário (loading / erro / sem vínculo / inativo) ----
  if (funcionario.isPending) return <LoadingState texto="Carregando seus dados..." />;
  if (funcionario.isError)
    return (
      <Alert tom="perigo" titulo="Não foi possível carregar seu cadastro">
        {mensagemErro(funcionario.error)}
      </Alert>
    );
  if (!funcionario.data)
    return (
      <>
        <PageHeader titulo={`Olá, ${perfil.nome.split(" ")[0]}`} />
        <Alert tom="aviso" titulo="Seu cadastro ainda não foi vinculado">
          Procure o administrador e peça para vincular o seu login ({usuario.email}) a um funcionário. Até lá, não é possível registrar ponto.
        </Alert>
      </>
    );
  if (!funcionario.data.ativo)
    return (
      <Alert tom="aviso" titulo="Cadastro inativo">
        Seu cadastro de funcionário está inativo. Fale com o administrador.
      </Alert>
    );

  const f = funcionario.data;

  return (
    <>
      <PageHeader titulo={`Olá, ${perfil.nome.split(" ")[0]}`} descricao={`${f.cargo} · ${f.departamentos?.nome}`} />

      {/* ---- Bater ponto ---- */}
      <Card className="mb-6">
        <div className="flex flex-col items-center gap-5 px-5 py-8 text-center">
          <p className="text-sm capitalize text-texto-suave">{dataLonga}</p>
          <Relogio />

          {pontos.isPending && <LoadingState texto="Verificando o ponto de hoje..." />}
          {pontos.isError && <Alert tom="perigo">{mensagemErro(pontos.error)}</Alert>}

          {pontos.isSuccess && !hoje && (
            <Button tamanho="md" className="h-12 px-8 text-base" carregando={entrada.isPending} onClick={() => entrada.mutate(idFuncionario)}>
              {!entrada.isPending && <LogIn className="size-5" aria-hidden />}
              Registrar entrada
            </Button>
          )}

          {hoje?.status === "aberto" && (
            <>
              <p className="text-[15px]">
                Entrada às <strong>{formatarHora(hoje.hora_entrada)}</strong>. Bom trabalho!
              </p>
              <Button tamanho="md" className="h-12 px-8 text-base" carregando={saida.isPending} onClick={() => saida.mutate(hoje.id_registro_ponto)}>
                {!saida.isPending && <LogOut className="size-5" aria-hidden />}
                Registrar saída
              </Button>
            </>
          )}

          {hoje && hoje.status !== "aberto" && (
            <Alert tom="sucesso" className="text-left">
              Ponto de hoje concluído: {formatarHora(hoje.hora_entrada)} às {formatarHora(hoje.hora_saida)} (
              {horasTrabalhadas(hoje.hora_entrada, hoje.hora_saida)}).
            </Alert>
          )}
        </div>
      </Card>

      {/* ---- Histórico ---- */}
      <Card>
        <CardHeader titulo="Meu histórico" descricao="Seus últimos registros. Algo errado? Envie uma justificativa." />
        <DadosConsulta consulta={pontos} vazio={{ titulo: "Nenhum registro ainda", descricao: "Registre sua primeira entrada acima." }}>
          {(lista) => (
            <>
              {/* Computador: tabela */}
              <div className="hidden md:block">
                <Table>
                  <thead>
                    <tr>
                      <Th>Data</Th>
                      <Th>Entrada</Th>
                      <Th>Saída</Th>
                      <Th>Horas</Th>
                      <Th>Status</Th>
                      <Th className="text-right">Ação</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((r) => (
                      <Tr key={r.id_registro_ponto}>
                        <Td>
                          {formatarData(r.data)} <span className="text-texto-suave">{diaDaSemana(r.data)}</span>
                        </Td>
                        <Td className="tabular-nums">{formatarHora(r.hora_entrada)}</Td>
                        <Td className="tabular-nums">{formatarHora(r.hora_saida)}</Td>
                        <Td className="tabular-nums">{horasTrabalhadas(r.hora_entrada, r.hora_saida)}</Td>
                        <Td>
                          <StatusBadge status={r.status} />
                        </Td>
                        <Td className="text-right">
                          <AcaoJustificar registro={r} onJustificar={setJustificando} />
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              {/* Celular: cartões */}
              <ul className="divide-y divide-borda md:hidden">
                {lista.map((r) => (
                  <li key={r.id_registro_ponto} className="flex flex-col gap-2 px-5 py-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">
                        {formatarData(r.data)} <span className="font-normal text-texto-suave">{diaDaSemana(r.data)}</span>
                      </span>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="text-sm tabular-nums text-texto-suave">
                      {formatarHora(r.hora_entrada)} → {formatarHora(r.hora_saida)} · {horasTrabalhadas(r.hora_entrada, r.hora_saida)}
                    </p>
                    <div>
                      <AcaoJustificar registro={r} onJustificar={setJustificando} />
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </DadosConsulta>
      </Card>

      {justificando && (
        <JustificativaForm
          registro={justificando}
          carregando={justificativa.isPending}
          onFechar={() => setJustificando(null)}
          onSalvar={(dados) => justificativa.mutate(dados, { onSuccess: () => setJustificando(null) })}
        />
      )}
    </>
  );
}
