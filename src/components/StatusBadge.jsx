import { Badge } from "@/components/ui/Badge";

// Um só lugar define texto e cor de cada status (registro de ponto e justificativa).
const STATUS = {
  aberto: ["Em andamento", "info"],
  completo: ["Completo", "sucesso"],
  justificado: ["Justificado", "primaria"],
  pendente: ["Pendente", "aviso"],
  aprovada: ["Aprovada", "sucesso"],
  rejeitada: ["Rejeitada", "perigo"]
};

export function StatusBadge({ status }) {
  const [texto, tom] = STATUS[status] ?? [status, "neutro"];
  return <Badge tom={tom}>{texto}</Badge>;
}
