/* Peças do Dashboard em clima de jogo: a faixa do placar (nível, semana e
   ofensiva), o anel de XP do dia, os contadores e o foco. Só apresentam o
   que a visão do aluno já calcula (state/aluno.js e core/gamificacao.js). */

import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, CheckCircle2, Clock4, Crosshair, Flame, Target, Zap } from "lucide-react";
import { fmtMin } from "../../core/nucleo.js";
import { recadoDoDia, XP } from "../../core/gamificacao.js";
import { LIMITE_FOCO } from "../../core/diagnostico.js";

const fmtNum = (n) => Number(n || 0).toLocaleString("pt-BR");
const pctDe = (feito, total) => (total ? Math.min(100, Math.round((feito / total) * 100)) : 0);

/* Anel de progresso (SVG). O texto do meio vem nos filhos. */
export function Anel({ pct, tamanho = 64, espessura = 7, className = "", children }) {
  const r = (tamanho - espessura) / 2;
  const volta = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, pct || 0));
  return (
    <div className={`anel ${className}`} style={{ width: tamanho, height: tamanho }}>
      <svg viewBox={`0 0 ${tamanho} ${tamanho}`} aria-hidden="true">
        <circle className="anel-trilho" cx={tamanho / 2} cy={tamanho / 2} r={r} strokeWidth={espessura} />
        {p > 0 && (
          <circle className="anel-valor" cx={tamanho / 2} cy={tamanho / 2} r={r} strokeWidth={espessura}
            strokeDasharray={`${(p / 100) * volta} ${volta}`} transform={`rotate(-90 ${tamanho / 2} ${tamanho / 2})`} />
        )}
      </svg>
      <div className="anel-meio">{children}</div>
    </div>
  );
}

/* Ícone num bloco colorido com relevo, como peça de jogo. */
export const Peca = ({ cor, icone: Icone, children, className = "" }) => (
  <span className={`peca ${className}`} style={{ "--peca": cor }} aria-hidden="true">{Icone ? <Icone /> : children}</span>
);

/* A faixa do topo. dados vem de v.placar e v.semana; sem dados (a réplica do
   editor de textos), os números aparecem como traço. */
export function PlacarAluno({ nome, titulo, linha, data, placar, semana }) {
  const nivel = placar?.nivel;
  const r = semana?.resumo;
  const metas = r ? r.metas + (semana.legado?.metas || 0) : 0;
  const cumpridas = r ? r.cumpridas + (semana.legado?.cumpridas || 0) : 0;
  const feito = r ? r.minutosFeitos + (semana.legado?.minutosFeitos || 0) : 0;
  const pctSemana = pctDe(cumpridas, metas);
  const ofensiva = placar?.ofensiva;
  const dias = ofensiva?.dias ?? null;

  return (
    <section className="placar" aria-label="Seu placar">
      <div className="placar-quem">
        <div className="placar-avatar">
          <span aria-hidden="true">{(nome || "?").charAt(0)}</span>
          <b className="placar-moeda" title={nivel ? `Nível ${nivel.nivel}` : undefined}>{nivel ? nivel.nivel : "–"}</b>
        </div>
        <div className="placar-texto">
          {data && <p className="placar-data">{data}</p>}
          <h1>{titulo}</h1>
          {linha && <p className="placar-linha">{linha}</p>}
        </div>
      </div>

      <div className="placar-bloco">
        <span className="placar-rotulo">Esta semana</span>
        <div className="placar-par">
          <Anel pct={pctSemana} tamanho={58} espessura={6} className="anel--claro"><b className="num">{r ? `${pctSemana}%` : "–"}</b></Anel>
          <div>
            <b className="placar-grande num">{r ? `${cumpridas}/${metas}` : "–"}</b>
            <small>metas · {fmtMin(feito)}</small>
          </div>
        </div>
      </div>

      <div className="placar-bloco">
        <span className="placar-rotulo">Ofensiva</span>
        <div className="placar-par">
          <Peca cor="#f08a24" icone={Flame} className="peca--chama" />
          <div>
            <b className="placar-grande num">{dias ?? "–"}</b>
            <small>{dias === 1 ? "dia seguido" : "dias seguidos"}</small>
          </div>
        </div>
        <ol className="placar-dias" aria-label="Dias estudados nesta semana">
          {(ofensiva?.semana || "STQQSSD".split("").map((letra) => ({ letra }))).map((d, i) => (
            <li key={i} data-estudou={d.estudou || undefined} data-hoje={d.hoje || undefined} data-futuro={d.futuro || undefined}
              title={d.nome ? `${d.nome}: ${d.estudou ? "estudou" : d.futuro ? "ainda vem" : "sem estudo"}` : undefined}>
              <i /><span>{d.letra}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="placar-bloco placar-bloco--nivel">
        <span className="placar-rotulo">Nível {nivel ? nivel.nivel : "–"}</span>
        <div className="placar-xp num"><b className="placar-grande">{nivel ? fmtNum(nivel.noNivel) : "–"}</b><small>/ {nivel ? fmtNum(nivel.proximo) : "–"} XP</small></div>
        <div className="placar-barra" role="progressbar" aria-label="XP até o próximo nível" aria-valuemin={0} aria-valuemax={100} aria-valuenow={nivel?.pct || 0}>
          <i style={{ width: `${nivel?.pct || 0}%` }} />
        </div>
        <small>{nivel ? `faltam ${fmtNum(nivel.falta)} XP para o nível ${nivel.nivel + 1}` : "XP de minutos, questões e metas"}</small>
      </div>
    </section>
  );
}

/* O anel do dia: XP ganho hoje contra o que as metas de hoje valem. */
export function CartaoXpDia({ ganho, alvo, children }) {
  const pct = pctDe(ganho, alvo);
  const recado = recadoDoDia(ganho, alvo);
  const falta = Math.max(0, alvo - ganho);
  return (
    <section className="cartao-jogo cartao-xp" aria-labelledby="t-xp">
      <header className="cartao-jogo-topo"><Peca cor="#5b4be0" icone={Zap} /><h2 id="t-xp">XP de hoje</h2></header>
      <div className="cartao-xp-corpo">
        <Anel pct={alvo ? pct : ganho ? 100 : 0} tamanho={148} espessura={12} className="anel--xp">
          {alvo > 0 && <span className="anel-pct num">{pct}%</span>}
          <b className="num">{fmtNum(ganho)}{alvo > 0 && <small>/{fmtNum(alvo)}</small>}</b>
          <span>XP hoje</span>
        </Anel>
        <div className="cartao-xp-texto">
          <h3>{recado.titulo}</h3>
          <p>{alvo > 0 && falta > 0 ? <>Faltam <b className="num">{fmtNum(falta)} XP</b>. </> : null}{recado.texto}</p>
        </div>
      </div>
      {children}
      <p className="xp-regra">{XP.porMinuto} XP por minuto estudado · {XP.porQuestao} por questão · +{XP.porMeta} por meta concluída</p>
    </section>
  );
}

/* Contadores do dia e da semana, cada um com a sua barra. */
export function Contadores({ v }) {
  const q = v.placar?.questoesSemana;
  const itens = [
    { k: "metas", cor: "#4f5cf6", icone: CheckCircle2, valor: v.feitasHoje, total: v.totalHoje, texto: `${v.feitasHoje}/${v.totalHoje}`, rotulo: "metas de hoje" },
    { k: "tempo", cor: "#0d8fa6", icone: Clock4, valor: v.minutosHoje, total: v.minutosPlanejadosHoje, texto: `${fmtMin(v.minutosHoje)}/${fmtMin(v.minutosPlanejadosHoje)}`, rotulo: "de estudo hoje" },
    q && { k: "questoes", cor: "#e2761b", icone: Target, valor: q.feitas, total: q.alvo, texto: `${q.feitas}/${q.alvo}`, rotulo: "questões na semana" },
    v.progressoPlano && { k: "edital", cor: "#1e8f63", icone: BookOpen, valor: v.progressoPlano.pct, total: 100, texto: `${String(v.progressoPlano.pct).replace(".", ",")}%`, rotulo: "do edital visto" },
  ].filter(Boolean);
  return (
    <section className="cartao-jogo cartao-numeros" aria-labelledby="t-numeros">
      <header className="cartao-jogo-topo"><Peca cor="#1e8f63" icone={Target} /><h2 id="t-numeros">Seus números</h2></header>
      <ul className="contadores">
        {itens.map((x) => (
          <li key={x.k} style={{ "--cor": x.cor }}>
            <x.icone aria-hidden="true" />
            <div>
              <p><b className="num">{x.texto}</b> {x.rotulo}</p>
              <span className="contador-barra"><i style={{ width: `${pctDe(x.valor, x.total)}%` }} /></span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* O conteúdo com menos acerto nos últimos 30 dias (mesma regra dos focos
   do Desempenho). */
export function CartaoFoco({ foco, avaliados, aoRegistrar }) {
  return (
    <section className="cartao-jogo cartao-foco" aria-labelledby="t-foco">
      <header className="cartao-jogo-topo"><Peca cor="#c9405a" icone={Crosshair} /><h2 id="t-foco">Seu foco agora</h2></header>
      {foco ? (
        <>
          <p className="foco-nome">{foco.nome}</p>
          <p className="foco-contexto">{foco.contexto}</p>
          <p className="foco-dado"><b className="num">{String(foco.pct).replace(".", ",")}%</b> de acerto em <span className="num">{foco.total}</span> questões nos últimos 30 dias</p>
          <Link className="foco-link" to="/aluno/desempenho">Ver desempenho <ArrowRight aria-hidden="true" /></Link>
        </>
      ) : avaliados ? (
        <p className="foco-contexto">Nenhum conteúdo abaixo de {LIMITE_FOCO}% de acerto nos últimos 30 dias. Siga assim.</p>
      ) : (
        <>
          <p className="foco-contexto">Registre questões: o conteúdo com menos acerto nos últimos 30 dias aparece aqui.</p>
          {aoRegistrar && <button type="button" className="foco-link" onClick={aoRegistrar}>Registrar questões <ArrowRight aria-hidden="true" /></button>}
        </>
      )}
    </section>
  );
}
