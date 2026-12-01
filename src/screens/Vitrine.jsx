/* Vitrine do plano completo, para quem tem só o banco de questões (ou nenhum
   plano). É uma página ESTÁTICA: textos de src/config/vitrine.js e desenhos
   com dados fixos de demonstração. Não abre nenhuma tela do Aprova+ nem lê
   dados da mentoria. O botão grava o interesse (aluno e data) para o
   moderador medir a conversão. */

import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Bot, Check, CheckCircle2, Flame, Sparkles } from "lucide-react";
import { useApp } from "../state/AppContext.jsx";
import { useAcao } from "../state/hooks.js";
import { acessoDe } from "../core/acesso.js";
import { VITRINE } from "../config/vitrine.js";
import { Botao, Frase, Marca, MensagemErro } from "../ui/ui.jsx";

// desenhos com dados fixos (só ilustram; não são do aluno)
const MOCKS = {
  metas: () => (
    <div className="mock mock-metas">
      {[["#4B8FC4", "Mecânica", "1h30", true], ["#5AA555", "Citologia", "1h", false], ["#3FA99B", "Cinética", "1h", false]].map(([cor, nome, tempo, feita]) => (
        <span key={nome} className="mock-meta" style={{ "--cor": cor }}><i />{nome}<b>{tempo}</b>{feita ? <CheckCircle2 /> : <em />}</span>
      ))}
    </div>
  ),
  semana: () => (
    <div className="mock mock-semana">
      {["S", "T", "Q", "Q", "S"].map((d, i) => (
        <span key={i}><small>{d}</small>{[0, 1, 2].slice(0, 3 - (i % 2)).map((j) => <i key={j} style={{ "--cor": ["#4B8FC4", "#5AA555", "#E2761B", "#8A6BD6", "#3FA99B"][(i + j) % 5] }} />)}</span>
      ))}
    </div>
  ),
  flashcard: () => (
    <div className="mock mock-flashcard">
      <span className="mock-carta">O que é osmose?<small>toque para virar</small></span>
      <span className="mock-botoes"><i>De novo</i><i>Difícil</i><i>Bom</i><i>Fácil</i></span>
    </div>
  ),
  desempenho: () => (
    <div className="mock mock-desempenho">
      {[["Matemática", 82, "#4F5BEA"], ["Biologia", 74, "#5AA555"], ["Química", 58, "#3FA99B"], ["Física", 41, "#4B8FC4"]].map(([nome, pct, cor]) => (
        <span key={nome} style={{ "--cor": cor }}><small>{nome}</small><i style={{ width: `${pct}%` }} /><b>{pct}%</b></span>
      ))}
    </div>
  ),
  mentor: () => (
    <div className="mock mock-mentor">
      <span className="mock-balao mock-balao--aluno">Por que a resposta é a letra B?</span>
      <span className="mock-balao"><Bot />Repare que [A] dobrou e a velocidade quadruplicou…</span>
    </div>
  ),
};

export default function Vitrine() {
  const { s, usuario, hoje } = useApp();
  const acesso = acessoDe(usuario, hoje);
  const [enviado, setEnviado] = useState(false);
  const { executar, ocupado, erro } = useAcao();
  const quero = () => executar(async () => { await s.banco.registrarInteresse("vitrine"); setEnviado(true); });

  return (
    <div className="vitrine">
      <header className="escolha-topo">
        <Link to="/escolha" className="btn btn--vidro btn--sm"><ArrowLeft aria-hidden="true" />Voltar</Link>
        <Marca />
        <span />
      </header>

      <main className="vitrine-main">
        <section className="vitrine-hero">
          <span className="vitrine-selo"><Sparkles aria-hidden="true" />{VITRINE.sobretitulo}</span>
          <h1><Frase texto={VITRINE.titulo} /></h1>
          <p>{VITRINE.texto}</p>
          {acesso.banco && <p className="vitrine-ja"><Check aria-hidden="true" />O banco de questões já está liberado para você.</p>}
        </section>

        <div className="vitrine-blocos">
          {VITRINE.blocos.map((b, i) => {
            const Mock = MOCKS[b.mock];
            return (
              <section key={b.id} className={`vitrine-bloco${i % 2 ? " vitrine-bloco--inverso" : ""}`}>
                <div className="vitrine-bloco-texto">
                  {b.selo && <span className="vitrine-em-breve">{b.selo}</span>}
                  <h2>{b.titulo}</h2>
                  <p>{b.texto}</p>
                </div>
                {Mock && <div className="vitrine-bloco-arte" aria-hidden="true"><Mock /></div>}
              </section>
            );
          })}
        </div>

        <section className="vitrine-chamada" aria-live="polite">
          {enviado ? (
            <>
              <Flame aria-hidden="true" />
              <h2>{VITRINE.obrigado.titulo}</h2>
              <p>{VITRINE.obrigado.texto}</p>
              {acesso.banco && <Link className="btn btn--solido" to="/banco/inicio">Voltar ao banco de questões</Link>}
            </>
          ) : (
            <>
              <h2>{VITRINE.chamada.titulo}</h2>
              <p>{VITRINE.chamada.texto}</p>
              <MensagemErro erro={erro} />
              <Botao variante="solido" disabled={ocupado} onClick={quero}>{ocupado ? "Enviando…" : VITRINE.chamada.botao}</Botao>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
