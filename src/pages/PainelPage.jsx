import { Link } from "react-router-dom";
import { Users, LogIn, Timer, FileText } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardHeader } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/StatCard";
import { Alert } from "@/components/ui/States";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { StatusBadge } from "@/components/StatusBadge";
import { DadosConsulta } from "@/components/DadosConsulta";
import { useRegistrosDeHoje, useResumo } from "@/hooks/usePontos";
import { formatarHora, horasTrabalhadas } from "@/lib/format";
import { mensagemErro } from "@/lib/erros";

export function PainelPage() {
  const resumo = useResumo();
  const hoje = useRegistrosDeHoje();
  const r = resumo.data;

  return (
    <>
      <PageHeader titulo="Painel" descricao="Situação do ponto hoje." />

      {resumo.isError && (
        <Alert tom="perigo" className="mb-4" titulo="Não foi possível carregar os indicadores">
          {mensagemErro(resumo.error)}
        </Alert>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard rotulo="Funcionários ativos" valor={r?.funcionariosAtivos} icone={Users} para="/funcionarios" carregando={resumo.isPending} />
        <StatCard rotulo="Registros hoje" valor={r?.presentesHoje} icone={LogIn} tom="info" para="/registros" carregando={resumo.isPending} />
        <StatCard rotulo="Em andamento" valor={r?.emAndamento} icone={Timer} tom="sucesso" carregando={resumo.isPending} />
        <StatCard rotulo="Justificativas pendentes" valor={r?.justificativasPendentes} icone={FileText} tom="aviso" para="/justificativas" carregando={resumo.isPending} />
      </div>

      <Card>
        <CardHeader titulo="Pontos de hoje" />
        <DadosConsulta consulta={hoje} vazio={{ titulo: "Ninguém bateu ponto hoje", descricao: "Os registros aparecem aqui assim que forem feitos." }}>
          {(lista) => (
            <Table>
              <thead>
                <tr>
                  <Th>Funcionário</Th>
                  <Th>Entrada</Th>
                  <Th>Saída</Th>
                  <Th>Horas</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {lista.map((p) => (
                  <Tr key={p.id_registro_ponto}>
                    <Td className="font-medium">{p.funcionarios?.nome}</Td>
                    <Td className="tabular-nums">{formatarHora(p.hora_entrada)}</Td>
                    <Td className="tabular-nums">{formatarHora(p.hora_saida)}</Td>
                    <Td className="tabular-nums">{horasTrabalhadas(p.hora_entrada, p.hora_saida)}</Td>
                    <Td>
                      <StatusBadge status={p.status} />
                    </Td>
                  </Tr>
                ))}
              </tbody>
            </Table>
          )}
        </DadosConsulta>
      </Card>

      <p className="mt-4 text-sm text-texto-suave">
        Para analisar pedidos, abra <Link to="/justificativas" className="font-medium text-primaria hover:underline">Justificativas</Link>.
      </p>
    </>
  );
}
