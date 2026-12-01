/* Seleção múltipla compacta: um botão que resume o que está escolhido e,
   ao abrir, a lista com busca. Fecha ao tocar fora ou com Esc. */

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { normalizar } from "../../core/banco.js";

export function Selecao({ rotulo, opcoes, valor, aoMudar, vazio = "Todas", desabilitada = false, dica }) {
  const [aberta, setAberta] = useState(false);
  const [busca, setBusca] = useState("");
  const caixa = useRef(null);
  const id = useId();
  useEffect(() => {
    if (!aberta) return undefined;
    const fora = (e) => { if (!caixa.current?.contains(e.target)) setAberta(false); };
    const esc = (e) => { if (e.key === "Escape") setAberta(false); };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", fora); document.removeEventListener("keydown", esc); };
  }, [aberta]);
  useEffect(() => { if (!aberta) setBusca(""); }, [aberta]);

  const nomes = opcoes.filter((o) => valor.includes(o.id)).map((o) => o.nome);
  const resumo = !nomes.length ? vazio : nomes.length === 1 ? nomes[0] : `${nomes[0]} +${nomes.length - 1}`;
  const visiveis = busca ? opcoes.filter((o) => normalizar(o.nome).includes(normalizar(busca))) : opcoes;
  const alternar = (oid) => aoMudar(valor.includes(oid) ? valor.filter((x) => x !== oid) : [...valor, oid]);

  return (
    <div className="selecao" ref={caixa}>
      <span className="selecao-rotulo" id={`${id}-r`}>{rotulo}</span>
      <button type="button" className={`selecao-botao${nomes.length ? " selecao-botao--cheio" : ""}`} aria-haspopup="listbox" aria-expanded={aberta}
        aria-labelledby={`${id}-r ${id}-v`} disabled={desabilitada} onClick={() => setAberta((x) => !x)}>
        <span id={`${id}-v`}>{desabilitada && dica ? dica : resumo}</span><ChevronDown aria-hidden="true" />
      </button>
      {aberta && (
        <div className="selecao-caixa">
          {opcoes.length > 7 && (
            <label className="selecao-busca"><Search aria-hidden="true" /><input autoFocus value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar" aria-label={`Buscar em ${rotulo}`} /></label>
          )}
          <ul role="listbox" aria-multiselectable="true" aria-labelledby={`${id}-r`}>
            {visiveis.map((o) => (
              <li key={o.id} role="option" aria-selected={valor.includes(o.id)} tabIndex={0}
                onClick={() => alternar(o.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); alternar(o.id); } }}>
                <span className="selecao-check" aria-hidden="true">{valor.includes(o.id) && <Check />}</span>
                <span>{o.nome}{o.detalhe && <small>{o.detalhe}</small>}</span>
              </li>
            ))}
            {!visiveis.length && <li className="selecao-nada">Nada encontrado</li>}
          </ul>
          {valor.length > 0 && <button type="button" className="selecao-limpar" onClick={() => aoMudar([])}>Limpar</button>}
        </div>
      )}
    </div>
  );
}
