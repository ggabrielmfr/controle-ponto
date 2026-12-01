import { useEffect, useState } from "react";

// Relógio de tela (estado + efeito). É só visual: a hora oficial do ponto é a do SERVIDOR (trigger no banco).
export function Relogio() {
  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(id); // limpa o timer ao sair da página
  }, []);

  return (
    <time className="text-5xl font-semibold tabular-nums tracking-tight" dateTime={agora.toISOString()}>
      {agora.toLocaleTimeString("pt-BR", { timeZone: "America/Sao_Paulo" })}
    </time>
  );
}
