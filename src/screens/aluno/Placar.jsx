/* Peças do Dashboard: a faixa do placar (semana, ofensiva e horas), o cartão
   de hoje (tempo, metas e questões) e o foco. Só apresentam o que a visão do
   aluno já calcula (state/aluno.js e core/placar.js). */

import { Link } from "react-router-dom";
import { ArrowRight, Clock4, Crosshair, Flame } from "lucide-react";
import { fmtMin } from "../../core/nucleo.js";
import { recadoDoDia } from "../../core/placar.js";
import { LIMITE_FOCO } from "../../core/diagnostico.js";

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

/* Ícone num bloco colorido com relevo. */
export const Peca = ({ cor, icone: Icone, children, className = "" }) => (
  <span className={`peca ${className}`} style={{ "--peca": cor }} aria-hidden="true">{Icone ? <Icone /> : children}</span>
);

/* A faixa do topo. Sem dados (a réplica do editor de textos), os números
   aparecem como traço. */
export function PlacarAluno({ nome, titulo, linha, data, placar, semana }) {
  const r = semana?.resumo;
  const metas = r ? r.metas + (semana.legado?.metas || 0) : 0;
  const cumpridas = r ? r.cumpridas + (semana.legado?.cumpridas || 0) : 0;
  const pctSemana = pctDe(cumpridas, metas);
  const ofensiva = placar?.ofensiva;
  const dias = ofensiva?.dias ?? null;
  const min = placar?.minutos;

  return (
    <section className="placar" aria-label="Seu placar">
      <div className="placar-quem">
        <span className="placar-avatar" aria-hidden="true">{(nome || "?").charAt(0)}</span>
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
            <small>metas cumpridas</small>
          </div>
        </div>
      </div>

      <div className="placar-bloco">
        <span className="placar-rotulo">Ofensiva</span>
        <div className="placar-par">
          <Peca cor="#f08a24" icone={Flame} className="peca--placar" />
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

      <div className="placar-bloco">
        <span className="placar-rotulo">Horas<span className="placar-largo"> estudadas</span></span>
        <div className="placar-par">
          <Peca cor="#2fa37a" icone={Clock4} className="peca--placar" />
          <div>
            <b className="placar-grande num">{min ? fmtMin(min.total) : "–"}</b>
            <small>no total</small>
          </div>
        </div>
        <small className="placar-nota num">{min ? `${fmtMin(min.semana)} nesta semana` : "metas, estudo e questões"}</small>
      </div>
    </section>
  );
}

/* O dia: tempo estudado contra o tempo das metas de hoje, e três números. */
export function CartaoHoje({ v }) {
  const feito = v.placar.minutos.hoje;
  const alvo = v.minutosPlanejadosHoje;
  const pct = pctDe(feito, alvo);
  const recado = recadoDoDia(feito, alvo);
  const q = v.placar.questoesSemana;
  return (
    <section className="cartao-jogo cartao-hoje" aria-labelledby="t-hoje">
      <div className="cartao-hoje-corpo">
        <Anel pct={alvo ? pct : feito ? 100 : 0} tamanho={132} espessura={11} className="anel--dia">
          <b className="num">{fmtMin(feito)}</b>
          <span>{alvo ? `de ${fmtMin(alvo)}` : "hoje"}</span>
        </Anel>
        <div className="cartao-hoje-texto">
          <h2 id="t-hoje">{recado.titulo}</h2>
          <p>{recado.texto}</p>
        </div>
      </div>
      <dl className="cartao-hoje-numeros">
        <div><dt>metas de hoje</dt><dd className="num">{v.feitasHoje}/{v.totalHoje}</dd></div>
        {q && <div><dt>questões na semana</dt><dd className="num">{q.feitas}/{q.alvo}</dd></div>}
        {v.progressoPlano && <div><dt>do edital visto</dt><dd className="num">{String(v.progressoPlano.pct).replace(".", ",")}%</dd></div>}
      </dl>
    </section>
  );
}

/* O conteúdo com menos acerto nos últimos 30 dias (mesma regra dos focos
   do Desempenho). */
export function CartaoFoco({ foco, avaliados }) {
  return (
    <section className="cartao-jogo cartao-foco" aria-labelledby="t-foco">
      <header className="cartao-jogo-topo"><Peca cor="#c9405a" icone={Crosshair} /><h2 id="t-foco">Seu foco agora</h2></header>
      {foco ? (
        <>
          <p className="foco-nome">{foco.nome}</p>
          <p className="foco-contexto">{foco.contexto} · <b className="num">{String(foco.pct).replace(".", ",")}%</b> de acerto em <span className="num">{foco.total}</span> questões</p>
          <div className="foco-links">
            <Link className="foco-link" to={`/banco/questoes?materia=${foco.materiaId}&topico=${foco.topicoId}`}>Praticar no banco <ArrowRight aria-hidden="true" /></Link>
            <Link className="foco-link foco-link--leve" to="/aluno/desempenho">Ver desempenho</Link>
          </div>
        </>
      ) : avaliados ? (
        <p className="foco-contexto">Nenhum conteúdo abaixo de {LIMITE_FOCO}% de acerto nos últimos 30 dias. Siga assim.</p>
      ) : (
        <>
          <p className="foco-contexto">Resolva questões: o conteúdo com menos acerto nos últimos 30 dias aparece aqui.</p>
          <Link className="foco-link" to="/banco/questoes">Fazer questões no banco <ArrowRight aria-hidden="true" /></Link>
        </>
      )}
    </section>
  );
}
