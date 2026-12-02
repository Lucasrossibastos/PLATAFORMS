/* Gabarito das questões encontradas: um quadradinho por questão, na mesma
   numeração da lista. Em branco = sem resposta; verde = acertou; vermelho =
   errou, com a letra marcada ao lado. As da página aberta ficam contornadas;
   clicar leva até a questão. "Recolher" fica lembrado neste aparelho.
   Quando o gabarito sai da tela por cima, aparece um botão redondo no canto
   que volta até ele. */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUp, CheckCircle2, ChevronDown, Circle, XCircle } from "lucide-react";
import { resumoGabarito } from "../../core/banco.js";
import { TEXTOS_BANCO } from "../../config/banco.js";

const G = TEXTOS_BANCO.gabarito;
const CHAVE = "aprova:banco:gabarito-recolhido";

function lerRecolhido() {
  try { return localStorage.getItem(CHAVE) === "1"; } catch { return false; }
}
function gravarRecolhido(v) {
  try { localStorage.setItem(CHAVE, v ? "1" : "0"); } catch { /* sem armazenamento: só não lembra */ }
}

/* Se o gabarito já passou (está todo acima da tela) e onde pôr o botão: no
   .app, para herdar o tema e a cor do aluno. Fora da seção de resultados
   porque ela é um container e prenderia o position: fixed. */
function useGabaritoAcima(ref, ativo) {
  const [estado, setEstado] = useState({ acima: false, destino: null });
  useEffect(() => {
    const el = ref.current;
    if (!ativo || !el || typeof IntersectionObserver === "undefined") return undefined;
    const destino = el.closest(".app") || document.body;
    const obs = new IntersectionObserver(([e]) => setEstado({ acima: !e.isIntersecting && e.boundingClientRect.top < 0, destino }));
    obs.observe(el);
    return () => { obs.disconnect(); setEstado({ acima: false, destino: null }); };
  }, [ref, ativo]);
  return estado;
}

export function GabaritoGrade({ questoes, estado, naPagina, aoIr }) {
  const [recolhido, setRecolhido] = useState(lerRecolhido);
  const secao = useRef(null);
  const titulo = useRef(null);
  const { acima, destino } = useGabaritoAcima(secao, questoes.length > 0);
  if (!questoes.length) return null;
  const r = resumoGabarito(questoes, estado);
  const alternar = () => { setRecolhido(!recolhido); gravarRecolhido(!recolhido); };
  const voltar = () => {
    const reduzir = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    secao.current?.scrollIntoView({ behavior: reduzir ? "auto" : "smooth", block: "start" });
    titulo.current?.focus({ preventScroll: true });
  };

  return (
    <section className="gabarito" aria-labelledby="g-titulo" ref={secao}>
      <header className="gabarito-topo">
        <h3 id="g-titulo" tabIndex={-1} ref={titulo}>{G.titulo}</h3>
        <ul className="gabarito-legenda">
          <li className="gabarito-legenda--certa"><CheckCircle2 aria-hidden="true" /><b className="num">{r.certas}</b>{G.certas(r.certas)}</li>
          <li className="gabarito-legenda--errada"><XCircle aria-hidden="true" /><b className="num">{r.erradas}</b>{G.erradas(r.erradas)}</li>
          <li><Circle aria-hidden="true" /><b className="num">{r.branco}</b>{G.branco}</li>
        </ul>
        <button type="button" className="gabarito-alternar" aria-expanded={!recolhido} aria-controls="g-grade" onClick={alternar}>
          {recolhido ? G.mostrar : G.recolher}<ChevronDown aria-hidden="true" />
        </button>
      </header>
      <ol className="gabarito-grade" id="g-grade" hidden={recolhido}>
        {r.itens.map((it) => (
          <li key={it.id}>
            <button type="button" className={`gabarito-cel gabarito-cel--${it.situacao}${naPagina?.has(it.id) ? " gabarito-cel--pagina" : ""}`}
              aria-label={G.rotulo(it)} title={G.rotulo(it)} onClick={() => aoIr(it.id)}>
              <span className="num">{it.numero}</span>
              {it.letra && <><i aria-hidden="true">\</i><b>{it.letra}</b></>}
            </button>
          </li>
        ))}
      </ol>
      {acima && destino && createPortal(
        <button type="button" className="voltar-gabarito" aria-label={G.voltar} title={G.voltar} onClick={voltar}><ArrowUp aria-hidden="true" /></button>,
        destino,
      )}
    </section>
  );
}
