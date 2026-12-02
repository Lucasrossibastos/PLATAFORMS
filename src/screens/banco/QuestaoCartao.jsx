/* Uma questão do banco. O aluno marca a alternativa, diz o quanto tem
   certeza e confirma. Aí aparecem o certo e o errado e a resolução
   comentada. Cada confirmação grava uma tentativa (services/banco.js). */

import { useState } from "react";
import { Bookmark, BookmarkCheck, CheckCircle2, FlaskConical, RotateCcw, XCircle } from "lucide-react";
import { useApp } from "../../state/AppContext.jsx";
import { useAcao } from "../../state/hooks.js";
import { CONFIANCAS, nomeDificuldade } from "../../core/banco.js";
import { useVisualMateria } from "../../ui/Areas.jsx";
import { HtmlSeguro } from "../../ui/HtmlSeguro.jsx";
import { Botao, MensagemErro } from "../../ui/ui.jsx";
import { TEXTOS_BANCO } from "../../config/banco.js";

const T = TEXTOS_BANCO.questao;

export function QuestaoCartao({ questao: q, estado, alunoId, numero }) {
  const { s, ind } = useApp();
  const visual = useVisualMateria();
  const [escolha, setEscolha] = useState(null);
  const [confianca, setConfianca] = useState(null);
  const [resultado, setResultado] = useState(null); // { acertou, correta, comentario, confianca }
  const { executar, ocupado, erro } = useAcao();
  const salva = !!estado?.salvas?.[q.id];
  const anterior = estado?.respostas?.[q.id];
  const { cor } = visual(q.materiaId);
  const cabecalho = [ind?.nomeVestibular(q.vestibularId), ind?.nomeMateria(q.materiaId), ind?.nomeTopico(q.topicoId), q.ano].filter(Boolean);
  const assunto = q.subtopicoId ? ind?.nomeSubtopico(q.subtopicoId) : "";

  const confirmar = () => executar(async () => {
    const r = await s.banco.responder(alunoId, q, { alternativa: escolha, confianca });
    setResultado({ ...r, confianca });
  });
  const deNovo = () => { setResultado(null); setEscolha(null); setConfianca(null); };
  const estadoDa = (letra) => {
    if (!resultado) return escolha === letra ? "escolhida" : "";
    if (letra === resultado.correta) return "certa";
    return letra === escolha ? "errada" : "apagada";
  };

  return (
    <article className="questao" id={`questao-${q.id}`} tabIndex={-1} style={{ "--cor": cor }} aria-labelledby={`q-${q.id}`}>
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
                <span>{!resultado.acertou && `${T.resposta(resultado.correta)} · `}{CONFIANCAS.find((c) => c.id === resultado.confianca)?.nome}</span>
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
