/* Os quadrados da galeria de provas: o da banca (com a logo) e o da etapa
   (fase, aplicação). Só desenham; a navegação é de quem usa. */

import { ChevronRight, FileText } from "lucide-react";

export const urlLogo = (logo) => (logo ? `./${logo}` : null);

const contagem = (n) => (n === 0 ? "Em breve" : n === 1 ? "1 prova" : `${n} provas`);

function Rodape({ nome, total }) {
  return (
    <span className="tile-prova-rodape">
      <span><strong>{nome}</strong><small>{contagem(total)}</small></span>
      <i className="tile-prova-seta" aria-hidden="true"><ChevronRight /></i>
    </span>
  );
}

/* A logo da banca numa placa branca (as logos são feitas para fundo branco,
   também no tema escuro). Sem logo, o nome. */
export function LogoBanca({ banca, className = "" }) {
  const src = urlLogo(banca.logo);
  return (
    <span className={`placa-logo ${className}`}>
      {src ? <img src={src} alt="" loading="lazy" draggable="false" /> : banca.id === "outras" ? <FileText aria-hidden="true" /> : <strong>{banca.nome}</strong>}
    </span>
  );
}

export function TileBanca({ banca, total, aoAbrir }) {
  return (
    <button type="button" className={`tile-prova${total === 0 ? " tile-prova--vazio" : ""}`} style={{ "--cor": banca.cor }} onClick={aoAbrir}>
      <LogoBanca banca={banca} className="tile-prova-placa" />
      <Rodape nome={banca.nome} total={total} />
    </button>
  );
}

// o destaque do quadrado: "1ª", "PPL", "Regular"
export function TileEtapa({ banca, etapa, total, aoAbrir }) {
  return (
    <button type="button" className={`tile-prova tile-prova--etapa${total === 0 ? " tile-prova--vazio" : ""}`} style={{ "--cor": banca.cor }} onClick={aoAbrir}>
      <span className="tile-prova-placa tile-etapa-placa">
        <strong data-longa={etapa.sigla.length > 4 || undefined}>{etapa.sigla}</strong>
        {etapa.legenda && <small>{etapa.legenda}</small>}
      </span>
      <Rodape nome={etapa.nome} total={total} />
    </button>
  );
}
