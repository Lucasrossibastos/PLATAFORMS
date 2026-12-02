/* Provas para fazer, em quadrados: primeiro as bancas (com a logo), dentro
   delas as etapas (1ª e 2ª fase, ENEM regular/PPL/2ª aplicação…) e, por fim,
   as provas. A posição fica na URL (?banca=&etapa=), então o "voltar" do
   navegador sobe um nível. As provas antigas, sem banca ou sem etapa,
   aparecem no quadrado do exame delas ou em "Outras provas": nenhuma some. */

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowLeft, ClipboardCheck, ExternalLink, FileText } from "lucide-react";
import { useArquivoUrl, usePlano, useProvas } from "../../state/hooks.js";
import { fmtPct, pct } from "../../core/desempenho.js";
import { BANCAS, OUTRAS, bancaPorId, etapaPorId, organizarProvas } from "../../core/bancasProvas.js";
import { materialDoPrograma } from "../../midia.js";
import { CartaoProva } from "../../ui/Provas.jsx";
import { LogoBanca, TileBanca, TileEtapa } from "../../ui/BancasProvas.jsx";
import { Botao, Dialogo, Vazio } from "../../ui/ui.jsx";
import { FormSimulado } from "../comum/Registros.jsx";

/* Uma prova: a capa abre o PDF; "Registrar resultado" já vem com a prova preenchida. */
function ProvaDoAluno({ prova, resultado, aoRegistrar }) {
  const { url } = useArquivoUrl(prova.arquivo?.ref);
  return (
    <CartaoProva prova={prova} urlPdf={url} resultado={resultado}
      acoes={(
        <div className="cartao-prova-acoes">
          {url ? <a className="btn btn--solido btn--sm" href={url} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" />Abrir prova</a>
            : <span className="previa-linha">PDF indisponível neste aparelho</span>}
          <Botao variante="texto" tamanho="sm" icone={ClipboardCheck} onClick={aoRegistrar}>{resultado ? "Registrar de novo" : "Registrar resultado"}</Botao>
        </div>
      )} />
  );
}

const plural = (n) => `${n} ${n === 1 ? "prova" : "provas"}`;

export function ProvasParaFazer({ alunoId, registros, cursoPadrao }) {
  const provas = useProvas();
  const plano = usePlano(alunoId);
  const [params, setParams] = useSearchParams();
  const [registrar, setRegistrar] = useState(null);
  const raiz = useRef(null);
  const foco = useRef(null);
  const primeira = useRef(true);
  const bancaId = params.get("banca");
  const etapaId = params.get("etapa");

  // ao subir ou descer um nível, volta para o começo da galeria e leva o foco ao título
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    raiz.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    foco.current?.focus({ preventScroll: true });
  }, [bancaId, etapaId]);

  if (!provas || plano === undefined) return null;
  const doPrograma = provas.filter((p) => materialDoPrograma(p, plano?.modeloId || null));
  const { porBanca, outras } = organizarProvas(doPrograma);
  const ir = (b, e) => setParams(b ? (e ? { banca: b, etapa: e } : { banca: b }) : {});

  // o resultado mais recente de cada prova
  const ultimo = {};
  registros.filter((r) => r.provaId).forEach((r) => { if (!ultimo[r.provaId] || r.data > ultimo[r.provaId].data) ultimo[r.provaId] = r; });
  const grade = (lista) => (
    <div className="grade-provas">
      {lista.map((p) => (
        <ProvaDoAluno key={p.id} prova={p} aoRegistrar={() => setRegistrar(p)}
          resultado={ultimo[p.id] ? fmtPct(pct(ultimo[p.id].acertos, ultimo[p.id].total)) : null} />
      ))}
    </div>
  );

  const banca = bancaId === OUTRAS.id ? { ...OUTRAS, etapas: [], logo: null } : bancaPorId(bancaId);
  const grupo = banca && (banca.id === OUTRAS.id ? { total: outras.length, semEtapa: outras, porEtapa: new Map() } : porBanca.get(banca.id));
  const etapa = etapaPorId(banca, etapaId);
  const nivel = !banca ? "bancas" : banca.etapas.length && !etapa ? "etapas" : "provas";
  const lista = nivel === "provas" ? (etapa ? grupo.porEtapa.get(etapa.id) : grupo.semEtapa) : [];

  return (
    <section className="secao galeria" aria-labelledby="t-provas" ref={raiz}>
      {nivel === "bancas" ? (
        <>
          <div className="linha-titulo-secao">
            <h2 id="t-provas" className="subtitulo" tabIndex={-1} ref={foco}>Provas para fazer <small>escolha a banca</small></h2>
          </div>
          <div className="grade-tiles">
            {BANCAS.map((b) => <TileBanca key={b.id} banca={b} total={porBanca.get(b.id).total} aoAbrir={() => ir(b.id)} />)}
            {outras.length > 0 && <TileBanca banca={{ ...OUTRAS, logo: null }} total={outras.length} aoAbrir={() => ir(OUTRAS.id)} />}
          </div>
        </>
      ) : (
        <>
          <nav className="migalhas" aria-label="Você está em">
            <button type="button" className="migalhas-voltar" onClick={() => (etapa ? ir(banca.id) : ir())}><ArrowLeft aria-hidden="true" />Voltar</button>
            <ol>
              <li><button type="button" onClick={() => ir()}>Provas</button></li>
              <li>{etapa ? <button type="button" onClick={() => ir(banca.id)}>{banca.nome}</button> : <span aria-current="page">{banca.nome}</span>}</li>
              {etapa && <li><span aria-current="page">{etapa.nome}</span></li>}
            </ol>
          </nav>
          <header className="galeria-cabeca" style={{ "--cor": banca.cor }}>
            <LogoBanca banca={banca} className="galeria-cabeca-placa" />
            <div>
              <h2 id="t-provas" tabIndex={-1} ref={foco}>{banca.nome}{etapa ? <> <span>· {etapa.nome}</span></> : null}</h2>
              <p>{plural(etapa ? lista.length : grupo.total)}{!etapa && banca.etapas.length ? ` em ${banca.etapas.length} etapas` : ""}</p>
            </div>
          </header>

          {nivel === "etapas" ? (
            <>
              <div className="grade-tiles grade-tiles--etapas">
                {banca.etapas.map((e) => <TileEtapa key={e.id} banca={banca} etapa={e} total={grupo.porEtapa.get(e.id).length} aoAbrir={() => ir(banca.id, e.id)} />)}
              </div>
              {grupo.semEtapa.length > 0 && (
                <>
                  <h3 className="subtitulo galeria-sub">Outras provas da {banca.nome} <small>sem etapa definida</small></h3>
                  {grade(grupo.semEtapa)}
                </>
              )}
            </>
          ) : lista.length ? grade(lista) : (
            <div className="cartao"><Vazio icone={FileText} titulo="Nenhuma prova aqui ainda" texto="O professor ainda vai publicar as provas desta parte." /></div>
          )}
        </>
      )}

      <Dialogo aberto={!!registrar} aoFechar={() => setRegistrar(null)} titulo="Registrar resultado" largura={560}>
        {registrar && (
          <FormSimulado alunoId={alunoId} cursoPadrao={cursoPadrao} aoConcluir={() => setRegistrar(null)} aoCancelar={() => setRegistrar(null)}
            inicial={{ vestibularId: registrar.vestibularId || "", nome: registrar.titulo, ano: registrar.ano ?? "", provaId: registrar.id }} />
        )}
      </Dialogo>
    </section>
  );
}
