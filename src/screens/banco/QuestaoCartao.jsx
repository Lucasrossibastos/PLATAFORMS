/* Uma questão do banco. O cronômetro começa quando o cartão aparece na
   tela; o aluno marca a alternativa, diz o quanto tem certeza e confirma.
   Aí aparecem o certo e o errado, o tempo e a resolução comentada. Cada
   confirmação grava uma tentativa (services/banco.js). */

import { useEffect, useRef, useState } from "react";
import { Bookmark, BookmarkCheck, CheckCircle2, Clock4, FlaskConical, RotateCcw, XCircle } from "lucide-react";
import { useApp } from "../../state/AppContext.jsx";
import { useAcao } from "../../state/hooks.js";
import { CONFIANCAS, fmtSegundos, nomeDificuldade } from "../../core/banco.js";
import { useVisualMateria } from "../../ui/Areas.jsx";
import { HtmlSeguro } from "../../ui/HtmlSeguro.jsx";
import { Botao, MensagemErro } from "../../ui/ui.jsx";
import { TEXTOS_BANCO } from "../../config/banco.js";

const T = TEXTOS_BANCO.questao;

// conta o tempo a partir da primeira vez que o cartão fica visível
function useCronometro(parado) {
  const ref = useRef(null);
  const [inicio, setInicio] = useState(null);
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    if (inicio) return undefined;
    if (!ref.current || typeof IntersectionObserver === "undefined") { setInicio(Date.now()); return undefined; }
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInicio(Date.now()); obs.disconnect(); } }, { threshold: 0.35 });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [inicio]);
  useEffect(() => {
    if (!inicio || parado) return undefined;
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, [inicio, parado]);
  const segundos = inicio ? Math.max(0, Math.round((agora - inicio) / 1000)) : 0;
  return { ref, segundos, reiniciar: () => { setInicio(Date.now()); setAgora(Date.now()); } };
}

export function QuestaoCartao({ questao: q, estado, alunoId, numero }) {
  const { s, ind } = useApp();
  const visual = useVisualMateria();
  const [escolha, setEscolha] = useState(null);
  const [confianca, setConfianca] = useState(null);
  const [resultado, setResultado] = useState(null); // { acertou, correta, comentario, tempoSeg, confianca }
  const { executar, ocupado, erro } = useAcao();
  const crono = useCronometro(!!resultado);
  const salva = !!estado?.salvas?.[q.id];
  const anterior = estado?.respostas?.[q.id];
  const { cor } = visual(q.materiaId);
  const cabecalho = [ind?.nomeVestibular(q.vestibularId), ind?.nomeMateria(q.materiaId), ind?.nomeTopico(q.topicoId), q.ano].filter(Boolean);
  const assunto = q.subtopicoId ? ind?.nomeSubtopico(q.subtopicoId) : "";

  const confirmar = () => executar(async () => {
    const tempoSeg = crono.segundos;
    const r = await s.banco.responder(alunoId, q, { alternativa: escolha, confianca, tempoSeg });
    setResultado({ ...r, tempoSeg, confianca });
  });
  const deNovo = () => { setResultado(null); setEscolha(null); setConfianca(null); crono.reiniciar(); };
  const estadoDa = (letra) => {
    if (!resultado) return escolha === letra ? "escolhida" : "";
    if (letra === resultado.correta) return "certa";
    return letra === escolha ? "errada" : "apagada";
  };

  return (
    <article className="questao" id={`questao-${q.id}`} tabIndex={-1} style={{ "--cor": cor }} ref={crono.ref} aria-labelledby={`q-${q.id}`}>
      <header className="questao-topo">
        <h3 id={`q-${q.id}`}>{numero != null && <span className="questao-num num">{numero}</span>}{cabecalho.join(" | ")}</h3>
        <button type="button" className="questao-salvar" aria-pressed={salva} aria-label={salva ? T.salva : T.salvar} title={salva ? T.salva : T.salvar}
          onClick={() => executar(() => s.banco.salvar(alunoId, q.id, !salva))}>
          {salva ? <BookmarkCheck /> : <Bookmark />}
        </button>
      </header>

      <div className="questao-corpo">
        <div className="questao-selos">
          <span className={`selo selo-dif selo-dif--${q.dificuldade}`}><i aria-hidden="true" />{nomeDificuldade(q.dificuldade)}</span>
          {assunto && <span className="selo">{assunto}</span>}
          {q.teste && <span className="selo selo-teste"><FlaskConical aria-hidden="true" />{T.teste}</span>}
          {anterior && !resultado && <span className={`selo ${anterior.acertou ? "selo-ok" : "selo-erro"}`}>{T.jaRespondeu(anterior.acertou)}</span>}
          <span className="questao-tempo num" title="Tempo nesta questão"><Clock4 aria-hidden="true" />{fmtSegundos(resultado ? resultado.tempoSeg : crono.segundos)}</span>
        </div>

        <HtmlSeguro html={q.enunciado} className="questao-enunciado" />

        <div className="questao-alternativas" role="radiogroup" aria-label="Alternativas">
          {q.alternativas.map((a) => (
            <button key={a.letra} type="button" role="radio" aria-checked={escolha === a.letra} disabled={!!resultado || ocupado}
              className={`alternativa alternativa--${estadoDa(a.letra) || "livre"}`} onClick={() => setEscolha(a.letra)}>
              <span className="alternativa-letra">{a.letra}</span>
              <HtmlSeguro html={a.html} as="span" className="alternativa-texto" />
              {resultado && a.letra === resultado.correta && <CheckCircle2 className="alternativa-icone" aria-label="certa" />}
              {resultado && a.letra === escolha && !resultado.acertou && <XCircle className="alternativa-icone" aria-label="sua resposta" />}
            </button>
          ))}
        </div>

        {!resultado && escolha && (
          <div className="questao-confirmar">
            <span className="questao-pergunta" id={`c-${q.id}`}>{T.confianca}</span>
            <div className="confiancas" role="radiogroup" aria-labelledby={`c-${q.id}`}>
              {CONFIANCAS.map((c) => (
                <button key={c.id} type="button" role="radio" aria-checked={confianca === c.id} className={`confianca confianca--${c.id}`} onClick={() => setConfianca(c.id)}>{c.nome}</button>
              ))}
            </div>
            <MensagemErro erro={erro} />
            <Botao variante="solido" disabled={!confianca || ocupado} onClick={confirmar}>{ocupado ? "Conferindo…" : T.confirmar}</Botao>
          </div>
        )}

        {resultado && (
          <div className={`questao-resultado questao-resultado--${resultado.acertou ? "ok" : "erro"}`} role="status">
            <div className="questao-resultado-topo">
              {resultado.acertou ? <CheckCircle2 aria-hidden="true" /> : <XCircle aria-hidden="true" />}
              <div>
                <strong>{resultado.acertou ? T.acertou : T.errou}</strong>
                <span>{!resultado.acertou && `${T.resposta(resultado.correta)} · `}em {fmtSegundos(resultado.tempoSeg)} · {CONFIANCAS.find((c) => c.id === resultado.confianca)?.nome.toLowerCase()}</span>
              </div>
              <Botao variante="vidro" tamanho="sm" icone={RotateCcw} onClick={deNovo}>{T.deNovo}</Botao>
            </div>
            {resultado.comentario && (
              <section className="questao-comentario" aria-label={T.comentario}>
                <h4>{T.comentario}</h4>
                <HtmlSeguro html={resultado.comentario} />
              </section>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
