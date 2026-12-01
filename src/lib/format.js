// Formatação de datas/horas. O banco guarda "date" como "2026-12-01" e "time" como "08:30:00".
// Não usamos new Date("2026-12-01") porque ele interpreta como UTC e mostra o dia anterior no Brasil.

export function formatarData(iso) {
  if (!iso) return "—";
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}

export function formatarHora(hora) {
  return hora ? hora.slice(0, 5) : "—";
}

// Data de hoje (AAAA-MM-DD) no fuso de São Paulo — o mesmo usado pelo banco.
export function hojeISO() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}

export function primeiroDiaDoMesISO() {
  return hojeISO().slice(0, 8) + "01";
}

const emMinutos = (h) => {
  const [hh, mm] = h.split(":");
  return Number(hh) * 60 + Number(mm);
};

// "08:00" até "17:30" → "9h30". Sem saída → "—".
export function horasTrabalhadas(entrada, saida) {
  if (!entrada || !saida) return "—";
  const total = emMinutos(saida) - emMinutos(entrada);
  if (total < 0) return "—";
  return `${Math.floor(total / 60)}h${String(total % 60).padStart(2, "0")}`;
}

export function diaDaSemana(iso) {
  if (!iso) return "";
  const [a, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat("pt-BR", { weekday: "short" }).format(new Date(a, m - 1, d));
}
