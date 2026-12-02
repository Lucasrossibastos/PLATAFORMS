/* Banco de questões: os filtros em três grupos (o que estudar, o desafio e
   as preferências) e, abaixo, o gabarito e as questões encontradas. A cascata
   é disciplina → tópico → assunto. Por enquanto o filtro roda nas questões já
   carregadas (core/banco.js); com o banco grande, a mesma regra passa para o
   servidor. ?materia= e ?topico= chegam prontos (atalhos do Aprova+).

   Os filtros pessoais (não respondidas, que errei…) usam o estado do aluno do
   momento da busca: responder uma questão não a tira da lista no meio da
   resolução; o gabarito, esse sim, muda na hora. */

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Bookmark, Brain, CheckCircle2, ChevronDown, Circle, Columns2, FileQuestion, Rows3, Search, Settings2, SlidersHorizontal, Target, X, XCircle,
} from "lucide-react";
import { useApp } from "../../state/AppContext.jsx";
import { useEstadoBanco, useEu, useQuestoesBanco } from "../../state/hooks.js";
import {
  contarFiltros, contarPessoais, DIFICULDADES, FILTROS_PESSOAIS, FILTROS_VAZIOS, filtrarQuestoes, mudarCascata, opcoesEmCascata, ordenarQuestoes,
  paginaDoIndice, paginar, POR_PAGINA,
} from "../../core/banco.js";
import { Botao, Carregando, Vazio } from "../../ui/ui.jsx";
import { TEXTOS_BANCO } from "../../config/banco.js";
import { Selecao } from "./Selecao.jsx";
import { QuestaoCartao } from "./QuestaoCartao.jsx";
import { GabaritoGrade } from "./GabaritoGrade.jsx";
import { CabecalhoBanco } from "./BancoInicio.jsx";

const F = TEXTOS_BANCO.filtros;
const R = TEXTOS_BANCO.resultados;
const ICONE_PESSOAL = { naoRespondidas: Circle, salvas: Bookmark, acertei: CheckCircle2, errei: XCircle };
const CHAVE_MODO = "aprova:banco:modo";

function filtrosDaUrl(params) {
  const lista = (k) => (params.get(k) ? params.get(k).split(",").filter(Boolean) : []);
  return { ...FILTROS_VAZIOS, materias: lista("materia"), topicos: lista("topico"), subtopicos: lista("assunto") };
}

// o modo de leitura fica lembrado neste aparelho
function lerModo() {
  try { return localStorage.getItem(CHAVE_MODO) === "dividido" ? "dividido" : "padrao"; } catch { return "padrao"; }
}

export default function BancoQuestoes() {
  const { ind } = useApp();
  const eu = useEu();
  const questoes = useQuestoesBanco();
  const estado = useEstadoBanco(eu.id);
  const [params] = useSearchParams();
  const [rascunho, setRascunho] = useState(() => filtrosDaUrl(params));
  const [aplicados, setAplicados] = useState(() => filtrosDaUrl(params));
  const [estadoDaBusca, setEstadoDaBusca] = useState(null);
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(10);
  const [modo, setModo] = useState(lerModo);
  const [alvo, setAlvo] = useState(null); // { id, vez }: a questão escolhida no gabarito
  const topoResultados = useRef(null);
  // no celular os filtros começam fechados (senão a primeira questão fica duas telas abaixo)
  const celular = () => typeof window !== "undefined" && window.matchMedia?.("(max-width: 980px)").matches;
  const [abertos, setAbertos] = useState(() => !celular());

  const base = estadoDaBusca || estado;
  const encontradas = useMemo(
    () => (questoes && base ? ordenarQuestoes(filtrarQuestoes(questoes, aplicados, base)) : []),
    [questoes, base, aplicados],
  );
  const contagemPessoal = useMemo(() => (questoes && estado ? contarPessoais(questoes, estado) : {}), [questoes, estado]);

  // depois de trocar de página, rola até a questão escolhida no gabarito e a destaca
  useEffect(() => {
    if (!alvo) return undefined;
    const el = document.getElementById(`questao-${alvo.id}`);
    if (!el) return undefined;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    el.focus({ preventScroll: true });
    el.classList.add("questao--destaque");
    const t = setTimeout(() => el.classList.remove("questao--destaque"), 1600);
    return () => { clearTimeout(t); el.classList.remove("questao--destaque"); };
  }, [alvo]);

  if (!questoes || !estado || !ind) return <Carregando />;

  const op = opcoesEmCascata(ind, rascunho);
  const mudar = (campo, valor) => setRascunho((f) => mudarCascata(ind, f, campo, valor));
  const aplicar = (f) => { setAplicados(f); setEstadoDaBusca(estado); setPagina(1); };
  const buscar = () => { aplicar(rascunho); if (celular()) setAbertos(false); topoResultados.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const redefinir = () => { setRascunho(FILTROS_VAZIOS); aplicar(FILTROS_VAZIOS); };
  const tirar = (campo, id) => {
    const f = campo === "texto" ? { ...aplicados, texto: "" } : mudarCascata(ind, aplicados, campo, aplicados[campo].filter((x) => x !== id));
    setRascunho(f); aplicar(f);
  };
  const alternarPessoal = (id) => mudar("pessoais", rascunho.pessoais.includes(id) ? rascunho.pessoais.filter((x) => x !== id) : [...rascunho.pessoais, id]);
  const escolherModo = (m) => {
    setModo(m);
    try { localStorage.setItem(CHAVE_MODO, m); } catch { /* sem armazenamento: só não lembra */ }
  };

  const vestibulares = ind.vestibulares.filter((v) => questoes.some((q) => q.vestibularId === v.id));
  const nomeDe = {
    materias: (id) => ind.nomeMateria(id), topicos: (id) => ind.nomeTopico(id), subtopicos: (id) => ind.nomeSubtopico(id),
    dificuldades: (id) => DIFICULDADES.find((d) => d.id === id)?.nome, vestibulares: (id) => ind.nomeVestibular(id),
    pessoais: (id) => FILTROS_PESSOAIS.find((p) => p.id === id)?.nome,
  };
  const rotuloDe = { materias: F.disciplina, topicos: F.topico, subtopicos: F.assunto, dificuldades: F.dificuldade, vestibulares: F.instituicao };
  const chips = Object.keys(nomeDe).flatMap((campo) => aplicados[campo].map((id) => ({ campo, id, texto: rotuloDe[campo] ? `${rotuloDe[campo]}: ${nomeDe[campo](id)}` : nomeDe[campo](id) })));
  if (aplicados.texto.trim()) chips.push({ campo: "texto", id: "texto", texto: `Busca: “${aplicados.texto.trim()}”` });
  const pag = paginar(encontradas, pagina, porPagina);
  const pendente = JSON.stringify(rascunho) !== JSON.stringify(aplicados);
  const irPara = (p) => { setPagina(p); topoResultados.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const irParaQuestao = (id) => {
    const i = encontradas.findIndex((q) => q.id === id);
    if (i < 0) return;
    setPagina(paginaDoIndice(i, porPagina));
    setAlvo({ id, vez: Date.now() });
  };
  // só vale contornar "as desta página" quando há mais de uma página
  const naPagina = pag.paginas > 1 ? new Set(pag.itens.map((q) => q.id)) : null;

  return (
    <>
      <CabecalhoBanco icone={FileQuestion} cor="#E2761B" titulo="Banco de questões" texto="Monte o filtro e escolha como quer se desafiar." />

      <button type="button" className="filtros-alternar" aria-expanded={abertos} aria-controls="banco-filtros" onClick={() => setAbertos((x) => !x)}>
        <SlidersHorizontal aria-hidden="true" />Filtros{contarFiltros(aplicados) ? <b className="num">{contarFiltros(aplicados)}</b> : null}
        <ChevronDown aria-hidden="true" className="filtros-alternar-seta" />
      </button>
      <div className="banco-filtros" id="banco-filtros" hidden={!abertos}>
        <section className="cartao-filtro" aria-labelledby="f-estudar">
          <h2 id="f-estudar"><Brain aria-hidden="true" />{F.estudar}</h2>
          <Selecao rotulo={F.disciplina} opcoes={op.materias} valor={rascunho.materias} aoMudar={(v) => mudar("materias", v)} vazio={F.todas} />
          <Selecao rotulo={F.topico} opcoes={op.topicos.map((t) => ({ ...t, detalhe: rascunho.materias.length === 1 ? null : ind.nomeMateria(t.materiaId) }))} valor={rascunho.topicos} aoMudar={(v) => mudar("topicos", v)} vazio={F.todos} />
          <Selecao rotulo={F.assunto} opcoes={op.subtopicos} valor={rascunho.subtopicos} aoMudar={(v) => mudar("subtopicos", v)} vazio={F.todos}
            desabilitada={!rascunho.topicos.length} dica="Escolha um tópico antes" />
        </section>

        <section className="cartao-filtro" aria-labelledby="f-desafio">
          <h2 id="f-desafio"><Target aria-hidden="true" />{F.desafio}</h2>
          <div className="selecao">
            <span className="selecao-rotulo" id="f-dif">{F.dificuldade}</span>
            <div className="pilulas" role="group" aria-labelledby="f-dif">
              {DIFICULDADES.map((d) => (
                <button key={d.id} type="button" className={`pilula pilula-dif--${d.id}`} aria-pressed={rascunho.dificuldades.includes(d.id)}
                  onClick={() => mudar("dificuldades", rascunho.dificuldades.includes(d.id) ? rascunho.dificuldades.filter((x) => x !== d.id) : [...rascunho.dificuldades, d.id])}>
                  <i aria-hidden="true" />{d.nome}
                </button>
              ))}
            </div>
          </div>
          <Selecao rotulo={F.instituicao} opcoes={vestibulares} valor={rascunho.vestibulares} aoMudar={(v) => mudar("vestibulares", v)} vazio={F.todas} />
        </section>

        <section className="cartao-filtro" aria-labelledby="f-pref">
          <h2 id="f-pref"><Settings2 aria-hidden="true" />{F.preferencias}</h2>
          <label className="selecao">
            <span className="selecao-rotulo">{F.busca}</span>
            <span className="campo-busca"><Search aria-hidden="true" />
              <input className="entrada" type="search" value={rascunho.texto} placeholder={F.buscaDica}
                onChange={(e) => setRascunho((f) => ({ ...f, texto: e.target.value }))} onKeyDown={(e) => { if (e.key === "Enter") buscar(); }} />
            </span>
          </label>
          <div className="selecao">
            <span className="selecao-rotulo" id="f-pessoais">{F.pessoais}</span>
            <div className="filtros-pessoais" role="group" aria-labelledby="f-pessoais">
              {FILTROS_PESSOAIS.map((p) => {
                const Icone = ICONE_PESSOAL[p.id];
                return (
                  <button key={p.id} type="button" className={`filtro-pessoal filtro-pessoal--${p.id}`} aria-pressed={rascunho.pessoais.includes(p.id)}
                    onClick={() => alternarPessoal(p.id)}>
                    <Icone aria-hidden="true" /><span>{p.nome}</span><b className="num">{contagemPessoal[p.id] ?? 0}</b>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      <div className="banco-filtros-acoes" hidden={!abertos}>
        <Botao variante="vidro" icone={SlidersHorizontal} onClick={redefinir} disabled={!contarFiltros(rascunho) && !contarFiltros(aplicados)}>{F.redefinir}</Botao>
        <Botao variante="solido" icone={Search} onClick={buscar} className={pendente ? "btn--pendente" : ""}>{F.buscar}</Botao>
      </div>

      <section className="banco-resultados" ref={topoResultados} aria-labelledby="r-total">
        {chips.length > 0 && (
          <ul className="chips-filtro" aria-label="Filtros ativos">
            {chips.map((c) => (
              <li key={`${c.campo}:${c.id}`}><button type="button" onClick={() => tirar(c.campo, c.id)} aria-label={`Tirar o filtro ${c.texto}`}>{c.texto}<X aria-hidden="true" /></button></li>
            ))}
          </ul>
        )}
        <div className="banco-resultados-barra">
          <h2 id="r-total" className="num">{R.encontradas(encontradas.length)}</h2>
          <div className="modos" role="group" aria-label="Modo de leitura">
            <button type="button" aria-pressed={modo === "padrao"} onClick={() => escolherModo("padrao")}><Rows3 aria-hidden="true" />{R.padrao}</button>
            <button type="button" aria-pressed={modo === "dividido"} onClick={() => escolherModo("dividido")} title={R.divididoDica}><Columns2 aria-hidden="true" />{R.dividido}</button>
          </div>
          <label className="por-pagina">{R.porPagina}
            <select className="entrada" value={porPagina} onChange={(e) => { setPorPagina(Number(e.target.value)); setPagina(1); }}>
              {POR_PAGINA.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        </div>

        <GabaritoGrade questoes={encontradas} estado={estado} naPagina={naPagina} aoIr={irParaQuestao} />

        {pag.itens.length ? (
          <div className={`lista-questoes${modo === "dividido" ? " lista-questoes--dividido" : ""}`}>
            {pag.itens.map((q, i) => <QuestaoCartao key={q.id} questao={q} estado={estado} alunoId={eu.id} numero={(pag.pagina - 1) * porPagina + i + 1} />)}
          </div>
        ) : <div className="cartao"><Vazio icone={Search} titulo={R.vazio.titulo} texto={R.vazio.texto} /></div>}

        {pag.paginas > 1 && (
          <nav className="paginacao" aria-label="Páginas">
            <Botao variante="vidro" tamanho="sm" disabled={pag.pagina === 1} onClick={() => irPara(pag.pagina - 1)}>Anterior</Botao>
            {Array.from({ length: pag.paginas }, (_, i) => i + 1).map((n) => (
              <button key={n} type="button" className="paginacao-num num" aria-current={n === pag.pagina ? "page" : undefined} onClick={() => irPara(n)}>{n}</button>
            ))}
            <Botao variante="vidro" tamanho="sm" disabled={pag.pagina === pag.paginas} onClick={() => irPara(pag.pagina + 1)}>Próxima</Botao>
          </nav>
        )}
      </section>
    </>
  );
}
