import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { Paginacao } from "@/components/ui/Paginacao";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { StatusBadge } from "@/components/StatusBadge";
import { DadosConsulta } from "@/components/DadosConsulta";
import { RegistroForm } from "@/components/RegistroForm";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useFuncionarios } from "@/hooks/useFuncionarios";
import { useExcluirRegistro, useRegistros, useSalvarRegistro } from "@/hooks/usePontos";
import { diaDaSemana, formatarData, formatarHora, horasTrabalhadas, primeiroDiaDoMesISO, hojeISO } from "@/lib/format";

const POR_PAGINA = 15;

export function RegistrosPage() {
  const funcionarios = useFuncionarios();
  const [filtros, setFiltros] = useState({ de: primeiroDiaDoMesISO(), ate: hojeISO(), idFuncionario: "", status: "" });
  const [pagina, setPagina] = useState(1);
  const consulta = useRegistros({ ...filtros, pagina, porPagina: POR_PAGINA });
  const salvar = useSalvarRegistro();
  const excluir = useExcluirRegistro();
  const [editando, setEditando] = useState(null);
  const [excluindo, setExcluindo] = useState(null);

  // Mudou um filtro → volta para a página 1.
  const alterar = (campo) => (e) => {
    setFiltros((f) => ({ ...f, [campo]: e.target.value }));
    setPagina(1);
  };

  const Acoes = ({ r }) => (
    <div className="flex justify-end gap-1">
      <Button variante="fantasma" tamanho="sm" onClick={() => setEditando(r)}>
        <Pencil className="size-4" aria-hidden />
        Editar
      </Button>
      <Button variante="perigo-fantasma" tamanho="sm" onClick={() => setExcluindo(r)} aria-label="Excluir registro">
        <Trash2 className="size-4" aria-hidden />
      </Button>
    </div>
  );

  return (
    <>
      <PageHeader
        titulo="Registros de ponto"
        descricao="Acompanhe e corrija os pontos de todos os funcionários."
        acoes={
          <Button onClick={() => setEditando({})}>
            <Plus className="size-4" aria-hidden />
            Novo registro
          </Button>
        }
      />

      <Card className="mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field rotulo="De">
          <Input type="date" value={filtros.de} onChange={alterar("de")} />
        </Field>
        <Field rotulo="Até">
          <Input type="date" value={filtros.ate} onChange={alterar("ate")} />
        </Field>
        <Field rotulo="Funcionário">
          <Select value={filtros.idFuncionario} onChange={alterar("idFuncionario")}>
            <option value="">Todos</option>
            {(funcionarios.data ?? []).map((f) => (
              <option key={f.id_funcionario} value={f.id_funcionario}>
                {f.nome}
              </option>
            ))}
          </Select>
        </Field>
        <Field rotulo="Status">
          <Select value={filtros.status} onChange={alterar("status")}>
            <option value="">Todos</option>
            <option value="aberto">Em andamento</option>
            <option value="completo">Completo</option>
            <option value="justificado">Justificado</option>
          </Select>
        </Field>
      </Card>

      <Card>
        <DadosConsulta
          consulta={consulta}
          estaVazio={(d) => d.itens.length === 0}
          vazio={{ titulo: "Nenhum registro encontrado", descricao: "Ajuste os filtros ou crie um registro manual." }}
        >
          {({ itens, total }) => (
            <>
              <div className="hidden md:block">
                <Table>
                  <thead>
                    <tr>
                      <Th>Data</Th>
                      <Th>Funcionário</Th>
                      <Th>Entrada</Th>
                      <Th>Saída</Th>
                      <Th>Horas</Th>
                      <Th>Status</Th>
                      <Th className="text-right">Ações</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {itens.map((r) => (
                      <Tr key={r.id_registro_ponto}>
                        <Td>
                          {formatarData(r.data)} <span className="text-texto-suave">{diaDaSemana(r.data)}</span>
                        </Td>
                        <Td className="font-medium">{r.funcionarios?.nome}</Td>
                        <Td className="tabular-nums">{formatarHora(r.hora_entrada)}</Td>
                        <Td className="tabular-nums">{formatarHora(r.hora_saida)}</Td>
                        <Td className="tabular-nums">{horasTrabalhadas(r.hora_entrada, r.hora_saida)}</Td>
                        <Td>
                          <StatusBadge status={r.status} />
                        </Td>
                        <Td>
                          <Acoes r={r} />
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              </div>

              <ul className="divide-y divide-borda md:hidden">
                {itens.map((r) => (
                  <li key={r.id_registro_ponto} className="flex flex-col gap-2 px-5 py-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium">{r.funcionarios?.nome}</p>
                        <p className="text-sm text-texto-suave">{formatarData(r.data)}</p>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                    <p className="text-sm tabular-nums text-texto-suave">
                      {formatarHora(r.hora_entrada)} → {formatarHora(r.hora_saida)} · {horasTrabalhadas(r.hora_entrada, r.hora_saida)}
                    </p>
                    <Acoes r={r} />
                  </li>
                ))}
              </ul>

              <div className="px-5 pb-4">
                <Paginacao
                  pagina={pagina}
                  paginas={Math.max(1, Math.ceil(total / POR_PAGINA))}
                  total={total}
                  porPagina={POR_PAGINA}
                  onMudar={setPagina}
                  carregando={consulta.isFetching}
                />
              </div>
            </>
          )}
        </DadosConsulta>
      </Card>

      {editando && (
        <RegistroForm
          inicial={editando.id_registro_ponto ? editando : undefined}
          carregando={salvar.isPending}
          onFechar={() => setEditando(null)}
          onSalvar={(dados) => salvar.mutate(dados, { onSuccess: () => setEditando(null) })}
        />
      )}

      <ConfirmDialog
        aberto={Boolean(excluindo)}
        titulo="Excluir registro de ponto?"
        texto="As justificativas ligadas a este registro também serão excluídas."
        carregando={excluir.isPending}
        onFechar={() => setExcluindo(null)}
        onConfirmar={() => excluir.mutate(excluindo.id_registro_ponto, { onSettled: () => setExcluindo(null) })}
      />
    </>
  );
}
