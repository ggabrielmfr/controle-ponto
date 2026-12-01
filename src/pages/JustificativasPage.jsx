import { useState } from "react";
import { Check, X, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusBadge } from "@/components/StatusBadge";
import { DadosConsulta } from "@/components/DadosConsulta";
import { AvaliacaoForm } from "@/components/AvaliacaoForm";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useAuth } from "@/contexts/AuthContext";
import { useAvaliarJustificativa, useExcluirJustificativa, useJustificativas } from "@/hooks/useJustificativas";
import { cn } from "@/lib/cn";
import { formatarData, formatarHora } from "@/lib/format";

const FILTROS = [
  { valor: "", rotulo: "Todas" },
  { valor: "pendente", rotulo: "Pendentes" },
  { valor: "aprovada", rotulo: "Aprovadas" },
  { valor: "rejeitada", rotulo: "Rejeitadas" }
];

// A MESMA página serve aos dois perfis. O banco (RLS) entrega ao admin todas as justificativas
// e ao usuário só as suas; aqui a interface só decide quais botões mostrar.
export function JustificativasPage() {
  const { ehAdmin } = useAuth();
  const [filtro, setFiltro] = useState("");
  const [avaliando, setAvaliando] = useState(null); // { justificativa, decisao }
  const [cancelando, setCancelando] = useState(null);

  const consulta = useJustificativas(filtro || undefined);
  const avaliar = useAvaliarJustificativa();
  const excluir = useExcluirJustificativa();

  return (
    <>
      <PageHeader
        titulo={ehAdmin ? "Justificativas" : "Minhas justificativas"}
        descricao={ehAdmin ? "Analise os pedidos dos funcionários." : "Acompanhe o andamento dos seus pedidos."}
      />

      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Filtrar por status">
        {FILTROS.map((f) => (
          <button
            key={f.valor}
            role="tab"
            aria-selected={filtro === f.valor}
            onClick={() => setFiltro(f.valor)}
            className={cn(
              "cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              filtro === f.valor ? "border-primaria bg-primaria-suave text-primaria" : "border-borda bg-superficie text-texto-suave hover:text-texto"
            )}
          >
            {f.rotulo}
          </button>
        ))}
      </div>

      <DadosConsulta
        consulta={consulta}
        vazio={{ titulo: "Nenhuma justificativa", descricao: ehAdmin ? "Nada por aqui neste filtro." : "Use o botão Justificar no seu histórico de ponto." }}
      >
        {(lista) => (
          <ul className="flex flex-col gap-3">
            {lista.map((j) => {
              const r = j.registros_pontos;
              const pendente = j.status === "pendente";
              return (
                <li key={j.id_justificativa}>
                  <Card className="p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        {ehAdmin && <p className="font-semibold">{r?.funcionarios?.nome}</p>}
                        <p className="text-sm text-texto-suave">
                          Registro de {formatarData(r?.data)} · {formatarHora(r?.hora_entrada)} → {formatarHora(r?.hora_saida)} · enviada em{" "}
                          {formatarData(j.data_justificativa)}
                        </p>
                      </div>
                      <StatusBadge status={j.status} />
                    </div>

                    <p className="mt-3 text-[15px]">{j.descricao}</p>
                    {j.parecer && (
                      <p className="mt-3 rounded-lg bg-superficie-2 px-3 py-2 text-sm">
                        <span className="font-medium">Parecer: </span>
                        {j.parecer}
                      </p>
                    )}

                    {/* Botões por perfil (a permissão de verdade está no RLS) */}
                    {pendente && ehAdmin && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button tamanho="sm" onClick={() => setAvaliando({ justificativa: j, decisao: "aprovada" })}>
                          <Check className="size-4" aria-hidden />
                          Aprovar
                        </Button>
                        <Button tamanho="sm" variante="perigo-fantasma" onClick={() => setAvaliando({ justificativa: j, decisao: "rejeitada" })}>
                          <X className="size-4" aria-hidden />
                          Rejeitar
                        </Button>
                      </div>
                    )}
                    {pendente && !ehAdmin && (
                      <div className="mt-4">
                        <Button tamanho="sm" variante="perigo-fantasma" onClick={() => setCancelando(j)}>
                          <Trash2 className="size-4" aria-hidden />
                          Cancelar pedido
                        </Button>
                      </div>
                    )}
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </DadosConsulta>

      {avaliando && (
        <AvaliacaoForm
          {...avaliando}
          carregando={avaliar.isPending}
          onFechar={() => setAvaliando(null)}
          onSalvar={(dados) => avaliar.mutate(dados, { onSuccess: () => setAvaliando(null) })}
        />
      )}

      <ConfirmDialog
        aberto={Boolean(cancelando)}
        titulo="Cancelar justificativa?"
        texto="O pedido será removido e não será analisado."
        rotuloConfirmar="Cancelar pedido"
        carregando={excluir.isPending}
        onFechar={() => setCancelando(null)}
        onConfirmar={() => excluir.mutate(cancelando.id_justificativa, { onSuccess: () => setCancelando(null) })}
      />
    </>
  );
}
