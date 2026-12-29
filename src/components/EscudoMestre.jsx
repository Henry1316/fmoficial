import React, { useMemo, useState } from "react";
import { CONDS_RESUMO } from "../data/dicas.js";

const ABAS = [
  { id: "cds", label: "CDs" },
  { id: "cob", label: "Cobertura" },
  { id: "queda", label: "Quedas" },
  { id: "exaust", label: "Exaustão" },
  { id: "conds", label: "Condições" },
];

const CDS_BASE = [
  ["Fácil", "10"],
  ["Média", "15"],
  ["Difícil", "20"],
  ["Muito Difícil", "30"],
  ["Lendário", "40"],
  ["Quase Impossível", "50"],
];

const CONCENTRACAO = [
  ["Recebeu dano", "CD 10 ou metade do dano (maior)"],
  ["Movido contra a vontade", "CD 5 + distância movida (m)"],
  ["Empurrado ou agarrado", "CD 10 + Atletismo do atacante"],
  ["Provocado", "CD 10 + perícia usada"],
];

const EXAUSTAO = [
  ["1", "−1 em rolagens, Defesa e CD; −1,5 m desloc."],
  ["2", "−2 geral; −3 m desloc.; Desprevenido"],
  ["3", "−3 geral; −4,5 m desloc.; −20 PV máx. (ou ¼); Exposto"],
  ["4", "−4 geral; −6 m desloc.; Condenado e Desorientado"],
  ["5", "−5 geral; −7,5 m desloc.; −50 PV máx. (em vez de 20)"],
  ["6", "Morte"],
];

export default function EscudoMestre({ aberto: abertoProp, onFechar, mostrarBotao = true }) {
  const [interno, setInterno] = useState(false);
  const [aba, setAba] = useState("cds");
  const [busca, setBusca] = useState("");

  const controlado = typeof abertoProp === "boolean";
  const aberto = controlado ? abertoProp : interno;
  const fechar = () => (controlado ? onFechar?.() : setInterno(false));
  const alternar = () => (controlado ? (aberto ? onFechar?.() : null) : setInterno((v) => !v));

  const condsFiltradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const lista = Object.entries(CONDS_RESUMO);
    if (!q) return lista;
    return lista.filter(
      ([nome, desc]) => nome.toLowerCase().includes(q) || desc.toLowerCase().includes(q)
    );
  }, [busca]);

  return (
    <div className="text-[#f2efe9]">
      {mostrarBotao && !controlado && (
        <button
          type="button"
          onClick={alternar}
          className="px-3 py-1.5 text-xs uppercase tracking-wider font-semibold rounded-[2px] border border-[#27272a] bg-[#121214] text-[#f2efe9] hover:border-[#b91c1c] transition-colors cursor-pointer"
        >
          {aberto ? "Fechar Escudo" : "Escudo do Mestre"}
        </button>
      )}

      {aberto && (
        <section className="mt-2 rounded-[2px] border border-[#27272a] bg-[#0b0b0c] shadow-lg overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-[#27272a] bg-[#121214]">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-4 bg-[#b91c1c] rounded-[1px]" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#f2efe9]">
                Escudo do Mestre · v2.5.2
              </h3>
            </div>
            <button
              type="button"
              onClick={fechar}
              className="text-xs text-[#9b968e] hover:text-[#f2efe9] px-1.5 py-0.5 rounded-[2px] border border-transparent hover:border-[#27272a] cursor-pointer"
            >
              Fechar
            </button>
          </div>

          <div className="flex flex-wrap gap-1 px-3 py-2 border-b border-[#27272a] bg-[#121214]/60">
            {ABAS.map((item) => {
              const ativo = aba === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAba(item.id)}
                  className={`px-2.5 py-1 text-[11px] uppercase tracking-wider rounded-[2px] border transition-colors cursor-pointer ${
                    ativo
                      ? "bg-[#b91c1c] border-[#b91c1c] text-[#f2efe9] font-semibold"
                      : "bg-[#0b0b0c] border-[#27272a] text-[#9b968e] hover:text-[#f2efe9]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="p-3 text-xs space-y-3 max-h-[380px] overflow-y-auto">
            {aba === "cds" && (
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-[2px] border border-[#27272a] bg-[#121214] p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-[#9b968e] mb-2">
                    CDs de Tarefa (p. 278)
                  </div>
                  <table className="w-full text-left border-collapse">
                    <tbody>
                      {CDS_BASE.map(([dif, cd]) => (
                        <tr key={dif} className="border-t border-[#27272a]/70 first:border-t-0">
                          <td className="py-1 text-[#f2efe9]">{dif}</td>
                          <td className="py-1 text-right font-mono font-semibold text-[#b91c1c]">
                            {cd}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="rounded-[2px] border border-[#27272a] bg-[#121214] p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-[#9b968e] mb-2">
                    Concentração — Fortitude (p. 320)
                  </div>
                  <div className="space-y-1.5">
                    {CONCENTRACAO.map(([sit, regra]) => (
                      <div key={sit} className="border-t border-[#27272a]/70 pt-1.5 first:border-t-0 first:pt-0">
                        <div className="text-[#f2efe9] font-medium">{sit}</div>
                        <div className="text-[#9b968e] text-[11px]">{regra}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {aba === "cob" && (
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-[2px] border border-[#27272a] bg-[#121214] p-2.5 space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-[#9b968e]">
                    Cobertura (p. 294)
                  </div>
                  <div>
                    <span className="font-semibold text-[#f2efe9]">Meia Cobertura:</span>{" "}
                    <span className="text-[#9b968e]">+2 Defesa e Reflexos (cobre ≥ ½ do corpo).</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#f2efe9]">Cobertura 3/4:</span>{" "}
                    <span className="text-[#9b968e]">+4 Defesa e Reflexos (cobre ≥ ¾ do corpo).</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#f2efe9]">Cobertura Total:</span>{" "}
                    <span className="text-[#9b968e]">
                      Impede ser alvo direto. Em área, o dano vai primeiro para os PV da estrutura.
                    </span>
                  </div>
                </div>

                <div className="rounded-[2px] border border-[#27272a] bg-[#121214] p-2.5 space-y-2">
                  <div className="text-[10px] uppercase tracking-wider text-[#9b968e]">
                    Camuflagem (p. 294)
                  </div>
                  <div>
                    <span className="font-semibold text-[#f2efe9]">Leve (20%):</span>{" "}
                    <span className="text-[#9b968e]">Atacante rola 1d10; em 1–2 o ataque erra.</span>
                  </div>
                  <div>
                    <span className="font-semibold text-[#f2efe9]">Total (50%):</span>{" "}
                    <span className="text-[#9b968e]">Atacante rola 1d10; em 1–5 o ataque erra.</span>
                  </div>
                  <div className="text-[11px] text-[#9b968e] pt-1 border-t border-[#27272a]/70">
                    Não acumulam entre si (vale a maior; camuflagem nunca passa de 50%). Só protege
                    contra ataques vindos do lado oposto.
                  </div>
                </div>
              </div>
            )}

            {aba === "queda" && (
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="rounded-[2px] border border-[#27272a] bg-[#121214] p-2.5 space-y-1.5">
                  <div className="text-[10px] uppercase tracking-wider text-[#9b968e]">
                    Quedas (p. 293)
                  </div>
                  <p className="text-[#9b968e]">
                    <span className="text-[#f2efe9] font-semibold">Queda livre:</span> 30 m/turno.{" "}
                    <span className="text-[#f2efe9] font-semibold">Dano:</span> 1d6 impacto a cada
                    3 m (máx. 30d6).
                  </p>
                  <p className="text-[#9b968e]">
                    <span className="text-[#f2efe9] font-semibold">≤ 6 m:</span> Atletismo CD 15 +
                    metros caídos anula o dano.
                  </p>
                  <p className="text-[#9b968e]">
                    <span className="text-[#f2efe9] font-semibold">Na água:</span> ignora os
                    primeiros 9 m; acima disso, Atletismo CD 10 + metros reduz pela metade.
                  </p>
                  <p className="text-[#9b968e]">
                    Ao cair em superfície, recebe <span className="text-[#f2efe9]">Caído</span>{" "}
                    (Movimento p/ levantar).
                  </p>
                </div>

                <div className="rounded-[2px] border border-[#27272a] bg-[#121214] p-2.5 space-y-1.5">
                  <div className="text-[10px] uppercase tracking-wider text-[#9b968e]">
                    Ataque de Oportunidade (p. 293)
                  </div>
                  <p className="text-[#9b968e]">
                    <span className="text-[#f2efe9] font-semibold">Gatilho:</span> criatura engajada
                    corpo a corpo sai do seu alcance sem Desengajar.
                  </p>
                  <p className="text-[#9b968e]">
                    <span className="text-[#f2efe9] font-semibold">Custo:</span> Reação. Não conta
                    como ação de Atacar (sem Ataque Extra).
                  </p>
                </div>
              </div>
            )}

            {aba === "exaust" && (
              <div className="rounded-[2px] border border-[#27272a] bg-[#121214] p-2.5">
                <div className="text-[10px] uppercase tracking-wider text-[#9b968e] mb-2">
                  Exaustão (p. 324) — descanso longo remove 1 nível
                </div>
                <table className="w-full text-left border-collapse">
                  <tbody>
                    {EXAUSTAO.map(([nv, efeito]) => (
                      <tr key={nv} className="border-t border-[#27272a]/70 first:border-t-0">
                        <td className="py-1.5 pr-3 font-mono font-semibold text-[#b91c1c] whitespace-nowrap">
                          Nível {nv}
                        </td>
                        <td className="py-1.5 text-[#f2efe9]">{efeito}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {aba === "conds" && (
              <div className="space-y-2">
                <input
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Filtrar condição (ex.: cego, caído, exposto)..."
                  className="w-full px-2.5 py-1.5 text-xs rounded-[2px] border border-[#27272a] bg-[#121214] text-[#f2efe9] placeholder-[#9b968e] focus:outline-none focus:border-[#b91c1c]"
                />
                <div className="grid sm:grid-cols-2 gap-1.5">
                  {condsFiltradas.map(([nome, desc]) => (
                    <div
                      key={nome}
                      className="rounded-[2px] border border-[#27272a] bg-[#121214] px-2.5 py-1.5"
                    >
                      <span className="font-semibold text-[#f2efe9]">{nome}:</span>{" "}
                      <span className="text-[#9b968e] text-[11px]">{desc}</span>
                    </div>
                  ))}
                  {condsFiltradas.length === 0 && (
                    <div className="text-[#9b968e] text-xs py-2">Nenhuma condição encontrada.</div>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
