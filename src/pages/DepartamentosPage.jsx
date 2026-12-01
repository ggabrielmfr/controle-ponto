import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DadosConsulta } from "@/components/DadosConsulta";
import { DepartamentoForm } from "@/components/DepartamentoForm";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useDepartamentos, useExcluirDepartamento, useSalvarDepartamento } from "@/hooks/useDepartamentos";

export function DepartamentosPage() {
  const consulta = useDepartamentos();
  const salvar = useSalvarDepartamento();
  const excluir = useExcluirDepartamento();
  const [editando, setEditando] = useState(null); // null = fechado | {} = novo | objeto = editar
  const [excluindo, setExcluindo] = useState(null);

  return (
    <>
      <PageHeader
        titulo="Departamentos"
        descricao="Setores da empresa."
        acoes={
          <Button onClick={() => setEditando({})}>
            <Plus className="size-4" aria-hidden />
            Novo departamento
          </Button>
        }
      />

      <DadosConsulta consulta={consulta} vazio={{ titulo: "Nenhum departamento", descricao: "Cadastre o primeiro para poder criar funcionários." }}>
        {(lista) => (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {lista.map((d) => (
              <li key={d.id_departamento}>
                <Card className="flex h-full flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold">{d.nome}</h2>
                    <Badge tom={d.ativo ? "sucesso" : "neutro"}>{d.ativo ? "Ativo" : "Inativo"}</Badge>
                  </div>
                  <p className="mt-2 flex-1 text-sm text-texto-suave">{d.descricao || "Sem descrição."}</p>
                  <div className="mt-4 flex gap-1">
                    <Button variante="fantasma" tamanho="sm" onClick={() => setEditando(d)}>
                      <Pencil className="size-4" aria-hidden />
                      Editar
                    </Button>
                    <Button variante="perigo-fantasma" tamanho="sm" onClick={() => setExcluindo(d)}>
                      <Trash2 className="size-4" aria-hidden />
                      Excluir
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </DadosConsulta>

      {editando && (
        <DepartamentoForm
          inicial={editando.id_departamento ? editando : undefined}
          carregando={salvar.isPending}
          onFechar={() => setEditando(null)}
          onSalvar={(dados) => salvar.mutate(dados, { onSuccess: () => setEditando(null) })}
        />
      )}

      <ConfirmDialog
        aberto={Boolean(excluindo)}
        titulo="Excluir departamento?"
        texto={`"${excluindo?.nome}" será removido. Se houver funcionários nele, a exclusão é bloqueada — desative-o.`}
        carregando={excluir.isPending}
        onFechar={() => setExcluindo(null)}
        onConfirmar={() => excluir.mutate(excluindo.id_departamento, { onSettled: () => setExcluindo(null) })}
      />
    </>
  );
}
