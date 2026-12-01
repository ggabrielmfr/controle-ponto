import { useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input, Select } from "@/components/ui/Field";
import { Table, Td, Th, Tr } from "@/components/ui/Table";
import { DadosConsulta } from "@/components/DadosConsulta";
import { FuncionarioForm } from "@/components/FuncionarioForm";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useExcluirFuncionario, useFuncionarios, useSalvarFuncionario } from "@/hooks/useFuncionarios";

export function FuncionariosPage() {
  const consulta = useFuncionarios();
  const salvar = useSalvarFuncionario();
  const excluir = useExcluirFuncionario();
  const [busca, setBusca] = useState("");
  const [situacao, setSituacao] = useState("todos");
  const [editando, setEditando] = useState(null);
  const [excluindo, setExcluindo] = useState(null);

  // Filtro feito no navegador: a lista de funcionários é pequena e já está em cache.
  const filtrar = (lista) =>
    lista.filter((f) => {
      const texto = `${f.nome} ${f.cargo} ${f.departamentos?.nome ?? ""}`.toLowerCase();
      const okBusca = texto.includes(busca.toLowerCase());
      const okSituacao = situacao === "todos" || (situacao === "ativos" ? f.ativo : !f.ativo);
      return okBusca && okSituacao;
    });

  const Acoes = ({ f }) => (
    <div className="flex justify-end gap-1">
      <Button variante="fantasma" tamanho="sm" onClick={() => setEditando(f)} aria-label={`Editar ${f.nome}`}>
        <Pencil className="size-4" aria-hidden />
        Editar
      </Button>
      <Button variante="perigo-fantasma" tamanho="sm" onClick={() => setExcluindo(f)} aria-label={`Excluir ${f.nome}`}>
        <Trash2 className="size-4" aria-hidden />
      </Button>
    </div>
  );

  return (
    <>
      <PageHeader
        titulo="Funcionários"
        descricao="Cadastro de quem registra ponto."
        acoes={
          <Button onClick={() => setEditando({})}>
            <Plus className="size-4" aria-hidden />
            Novo funcionário
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-texto-suave" aria-hidden />
          <Input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome, cargo ou departamento" className="pl-9" aria-label="Buscar" />
        </div>
        <Select value={situacao} onChange={(e) => setSituacao(e.target.value)} className="sm:w-44" aria-label="Situação">
          <option value="todos">Todos</option>
          <option value="ativos">Ativos</option>
          <option value="inativos">Inativos</option>
        </Select>
      </div>

      <Card>
        <DadosConsulta consulta={consulta} vazio={{ titulo: "Nenhum funcionário cadastrado", descricao: "Clique em Novo funcionário para começar." }}>
          {(todos) => {
            const lista = filtrar(todos);
            if (lista.length === 0) return <p className="px-5 py-12 text-center text-texto-suave">Nenhum funcionário encontrado com esse filtro.</p>;
            return (
              <>
                <div className="hidden md:block">
                  <Table>
                    <thead>
                      <tr>
                        <Th>Nome</Th>
                        <Th>Cargo</Th>
                        <Th>Departamento</Th>
                        <Th>Login</Th>
                        <Th>Situação</Th>
                        <Th className="text-right">Ações</Th>
                      </tr>
                    </thead>
                    <tbody>
                      {lista.map((f) => (
                        <Tr key={f.id_funcionario}>
                          <Td className="font-medium">{f.nome}</Td>
                          <Td>{f.cargo}</Td>
                          <Td>{f.departamentos?.nome}</Td>
                          <Td>{f.user_id ? <Badge tom="sucesso">Vinculado</Badge> : <Badge tom="aviso">Sem login</Badge>}</Td>
                          <Td>
                            <Badge tom={f.ativo ? "sucesso" : "neutro"}>{f.ativo ? "Ativo" : "Inativo"}</Badge>
                          </Td>
                          <Td>
                            <Acoes f={f} />
                          </Td>
                        </Tr>
                      ))}
                    </tbody>
                  </Table>
                </div>

                <ul className="divide-y divide-borda md:hidden">
                  {lista.map((f) => (
                    <li key={f.id_funcionario} className="flex flex-col gap-2 px-5 py-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-medium">{f.nome}</p>
                          <p className="text-sm text-texto-suave">
                            {f.cargo} · {f.departamentos?.nome}
                          </p>
                        </div>
                        <Badge tom={f.ativo ? "sucesso" : "neutro"}>{f.ativo ? "Ativo" : "Inativo"}</Badge>
                      </div>
                      {!f.user_id && <Badge tom="aviso">Sem login vinculado</Badge>}
                      <Acoes f={f} />
                    </li>
                  ))}
                </ul>
              </>
            );
          }}
        </DadosConsulta>
      </Card>

      {editando && (
        <FuncionarioForm
          inicial={editando.id_funcionario ? editando : undefined}
          carregando={salvar.isPending}
          onFechar={() => setEditando(null)}
          onSalvar={(dados) => salvar.mutate(dados, { onSuccess: () => setEditando(null) })}
        />
      )}

      <ConfirmDialog
        aberto={Boolean(excluindo)}
        titulo="Excluir funcionário?"
        texto={`"${excluindo?.nome}" será removido. Quem já tem registros de ponto não pode ser excluído — nesse caso, deixe como inativo.`}
        carregando={excluir.isPending}
        onFechar={() => setExcluindo(null)}
        onConfirmar={() => excluir.mutate(excluindo.id_funcionario, { onSettled: () => setExcluindo(null) })}
      />
    </>
  );
}
