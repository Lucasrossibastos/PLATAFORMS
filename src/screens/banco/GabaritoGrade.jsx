/* Gabarito das questões encontradas: um quadradinho por questão, na mesma
   numeração da lista. Em branco = sem resposta; verde = acertou; vermelho =
   errou, com a letra marcada ao lado. As da página aberta ficam contornadas;
   clicar leva até a questão. "Recolher" fica lembrado neste aparelho. */

import { useState } from "react";
import { CheckCircle2, ChevronDown, Circle, XCircle } from "lucide-react";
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

export function GabaritoGrade({ questoes, estado, naPagina, aoIr }) {
  const [recolhido, setRecolhido] = useState(lerRecolhido);
  if (!questoes.length) return null;
  const r = resumoGabarito(questoes, estado);
  const alternar = () => { setRecolhido(!recolhido); gravarRecolhido(!recolhido); };

  return (
    <section className="gabarito" aria-labelledby="g-titulo">
      <header className="gabarito-topo">
        <h3 id="g-titulo">{G.titulo}</h3>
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
    </section>
  );
}
