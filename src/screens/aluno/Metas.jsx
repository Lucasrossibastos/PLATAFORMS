import { useEffect, useRef, useState } from "react";
import { ArrowRight, CalendarDays, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock4, Hand, Lightbulb, Pin, RotateCcw, TriangleAlert } from "lucide-react";
import { fmtMin } from "../../core/nucleo.js";
import { diasEntre, fmtDataCurta, inicioDaSemana, somarDias } from "../../core/datas.js";
import { ehProgressao, HORIZONTE_DIAS } from "../../core/motorMetas.js";
import { CATEGORIAS, resumoDaSemana } from "../../core/metas.js";
import { useApp } from "../../state/AppContext.jsx";
import { useAcao } from "../../state/hooks.js";
import { Botao, MensagemErro } from "../../ui/ui.jsx";
import { IconeArea, useVisualMateria } from "../../ui/Areas.jsx";
import { Peca } from "./Placar.jsx";

const pct = (x) => `${Math.round((x || 0) * 100)}%`;
const ehRevisao = (m) => !ehProgressao(m);
const DIA_LONGO = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const diaLongo = (iso) => DIA_LONGO[new Date(`${iso}T12:00:00`).getDay()];

/* Roteiro de um tópico: os subtópicos (orientação dentro dele), que o aluno
   marca conforme estuda, e a dica que o professor deixou no tópico. */
function Roteiro({ parte, item, vistos, aoMarcarVisto, somenteLeitura, titulo }) {
  const { ind } = useApp();
  const [marcados, setMarcados] = useState({}); // responde na hora; o gravado confirma
  useEffect(() => setMarcados({}), [vistos]);
  const visto = (id) => marcados[id] ?? !!vistos?.[id];
  const marcar = (id, x) => { setMarcados((m) => ({ ...m, [id]: x })); aoMarcarVisto(id, x); };
  const subs = (item?.subtopicos || []).filter((id) => ind?.subtopico(id));
  const dica = ind?.topico(parte.topicoId)?.descricao;
  if (!subs.length && !dica) return null;
  return (
    <div className="meta-roteiro">
      {titulo && <strong className="meta-roteiro-titulo">{titulo}</strong>}
      {subs.length > 0 && (
        <ul>
          {subs.map((id) => (
            <li key={id}>
              {aoMarcarVisto && !somenteLeitura ? (
                <label><input type="checkbox" checked={visto(id)} onChange={(e) => marcar(id, e.target.checked)} /><span>{ind.nomeSubtopico(id)}</span></label>
              ) : <span className={visto(id) ? "meta-sub-visto" : undefined}>{ind.nomeSubtopico(id)}</span>}
            </li>
          ))}
        </ul>
      )}
      {dica && <p className="meta-dica"><Lightbulb aria-hidden="true" />{dica}</p>}
    </div>
  );
}

/* Os detalhes de uma meta, atrás do ícone de calendário: o dia, o tempo, se
   foi remarcada ou fixada e os acertos no tópico. Fecha ao tocar fora ou
   com Esc. */
function InfoMeta({ meta, atrasada, feita, acertos, totalQ, hoje }) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef(null);
  useEffect(() => {
    if (!aberto) return undefined;
    const fora = (e) => { if (!caixa.current?.contains(e.target)) setAberto(false); };
    const esc = (e) => { if (e.key === "Escape") setAberto(false); };
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", fora); document.removeEventListener("keydown", esc); };
  }, [aberto]);
  const dia = (iso) => `${iso === hoje ? "hoje" : diaLongo(iso).toLowerCase()}, ${fmtDataCurta(iso)}`;
  const real = meta.duracaoReal || meta.duracaoPlanejada;
  const linhas = [
    feita ? `Concluída ${dia(meta.concluidaEm)}` : atrasada ? `Atrasada: era para ${dia(meta.dataPlanejada)}` : `Meta de ${dia(meta.dataPlanejada)}`,
    feita && real !== meta.duracaoPlanejada ? `Planejada para ${fmtMin(meta.duracaoPlanejada)}, feita em ${fmtMin(real)}` : `Tempo planejado: ${fmtMin(meta.duracaoPlanejada)}`,
    meta.datasAnteriores?.length > 0 && `Remarcada: estava em ${meta.datasAnteriores.map(fmtDataCurta).join(", ")}`,
    meta.fixada && !feita && "Fixada neste dia por você",
    ehRevisao(meta) && CATEGORIAS[meta.categoria],
    acertos != null ? `${String(Math.round(acertos * 10) / 10).replace(".", ",")}% de acertos em ${totalQ} questões deste tópico` : "Nenhuma questão registrada deste tópico",
  ].filter(Boolean);
  return (
    <span className="meta-info" ref={caixa}>
      <button type="button" className={`meta-info-botao${atrasada && !feita ? " meta-info-botao--atrasada" : ""}`}
        aria-expanded={aberto} aria-label="Detalhes da meta" title="Detalhes da meta" onClick={() => setAberto((x) => !x)}>
        <CalendarDays aria-hidden="true" />
      </button>
      {aberto && <ul className="meta-info-caixa" role="note">{linhas.map((l) => <li key={l}>{l}</li>)}</ul>}
    </span>
  );
}

/* Uma meta. O tópico é o título (é ele que se estuda); a matéria fica na
   peça e no selo, com a cor de Materiais; embaixo, só a % vista do tópico;
   os detalhes (dia, remarcação, acertos) ficam no calendário. Tocar no
   círculo conclui com o tempo planejado; tocar no tempo deixa informar
   outro; tocar de novo desfaz (24 h). v: a visão do aluno (itens, questões,
   subtópicos vistos). */
export function MetaLinha({ meta, atrasada, aoConcluir, aoDesfazer, aoMarcarVisto, ocupado, somenteLeitura, v }) {
  const { ind } = useApp();
  const visual = useVisualMateria();
  const [editando, setEditando] = useState(false);
  const [minutos, setMinutos] = useState(meta.duracaoPlanejada);
  const feita = meta.status === "concluida";
  const { cor, icone } = visual(meta.materiaId);
  const nomeMateria = ind?.nomeMateria(meta.materiaId);
  const partes = meta.partes || [];
  const principal = partes[0] || (meta.topicoId ? { topicoId: meta.topicoId, itemId: meta.itemId } : null);
  const titulo = principal ? ind?.nomeTopico(principal.topicoId) : nomeMateria;
  const tempo = feita ? meta.duracaoReal || meta.duracaoPlanejada : meta.duracaoPlanejada;
  const itemDe = (p) => v?.itens?.find((it) => it.itemId === p.itemId);
  const questoes = principal ? (v?.questoes || []).filter((q) => q.topicoId === principal.topicoId) : [];
  const totalQ = questoes.reduce((x, q) => x + (q.total || 0), 0);
  const acertos = totalQ ? (questoes.reduce((x, q) => x + (q.acertos || 0), 0) / totalQ) * 100 : null;
  const alternar = () => (feita ? aoDesfazer?.(meta) : aoConcluir?.(meta));
  const visto = principal && !ehRevisao(meta) ? (feita ? principal.pctDepois : principal.pct) : null;

  return (
    <article className={`meta${atrasada ? " meta--atrasada" : ""}${feita ? " meta--feita" : ""}`} style={{ "--cor": cor }}>
      <Peca cor={cor} className="meta-peca"><IconeArea icone={icone} /></Peca>
      <div className="meta-corpo">
        <div className="meta-selos">
          <span className="selo selo--materia">{nomeMateria}</span>
          {editando && !feita ? (
            <form className="meta-tempo" onSubmit={(e) => { e.preventDefault(); setEditando(false); aoConcluir?.(meta, Number(minutos)); }}>
              <input className="entrada num" type="number" min="1" max="720" value={minutos} onChange={(e) => setMinutos(e.target.value)} aria-label="Minutos estudados" autoFocus />
              <Botao type="submit" tamanho="sm" icone={Check} disabled={ocupado} aria-label="Concluir com este tempo" />
            </form>
          ) : (
            <button type="button" className="selo selo--tempo meta-min" disabled={feita || somenteLeitura} onClick={() => setEditando(true)}
              title={feita ? undefined : "Estudou outro tempo? Toque para informar"} aria-label={`${fmtMin(tempo)} de ${ehRevisao(meta) ? "revisão" : "estudo"}${feita ? "" : ". Toque para informar outro tempo"}`}>
              <Clock4 aria-hidden="true" />{fmtMin(tempo)}
            </button>
          )}
          <InfoMeta meta={meta} atrasada={atrasada} feita={feita} acertos={acertos} totalQ={totalQ} hoje={v?.hoje} />
        </div>

        <h3 className="meta-titulo">{titulo}</h3>
        {visto != null ? (
          <p className="meta-visto num">
            <span className="meta-visto-barra" aria-hidden="true"><i style={{ width: pct(visto) }} /></span>
            {feita && principal.pctAntes != null ? <>{pct(principal.pctAntes)} → <b>{pct(principal.pctDepois)}</b> visto</> : <>{pct(visto)} visto</>}
            {feita && principal.concluiu && " · tópico concluído"}
          </p>
        ) : ehRevisao(meta) ? (
          <p className="meta-visto">Revisão</p>
        ) : !principal && meta.semConteudo ? (
          <p className="meta-visto">Conteúdo da matéria concluído: revise ou adiante outra</p>
        ) : null}
        {partes.length > 1 && (
          <p className="meta-segue">
            <ArrowRight aria-hidden="true" />
            {partes.slice(1).map((p, i) => <span key={`${p.itemId}${i}`}>{i > 0 && ", "}segue em <b>{ind?.nomeTopico(p.topicoId)}</b> ({fmtMin(p.minutos)})</span>)}
          </p>
        )}
        {!feita && principal && (
          <>
            <Roteiro parte={principal} item={itemDe(principal)} vistos={v?.subtopicosVistos} aoMarcarVisto={aoMarcarVisto} somenteLeitura={somenteLeitura} />
            {partes.slice(1).map((p, i) => (
              <Roteiro key={`${p.itemId}${i}`} parte={p} item={itemDe(p)} vistos={v?.subtopicosVistos} aoMarcarVisto={aoMarcarVisto} somenteLeitura={somenteLeitura} titulo={`Depois: ${ind?.nomeTopico(p.topicoId)}`} />
            ))}
          </>
        )}
      </div>

      <div className="meta-concluir">
        <span>{feita ? "Concluída" : "Concluir"}</span>
        <button type="button" className="check check--grande" aria-pressed={feita} disabled={ocupado || somenteLeitura} onClick={alternar}
          aria-label={`${feita ? "Desmarcar" : "Concluir"} ${titulo}, ${fmtMin(tempo)}`}>
          {feita && <Check aria-hidden="true" />}
        </button>
      </div>
    </article>
  );
}

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const diaEMes = (iso) => `${Number(iso.slice(8, 10))} de ${MESES[Number(iso.slice(5, 7)) - 1]}`;
const SEMANAS_ATRAS = 26; // quanto dá para voltar olhando o que já foi feito
const minutosDa = (m) => (m.status === "concluida" ? m.duracaoReal || m.duracaoPlanejada : m.duracaoPlanejada);

function nomeDaSemana(ini, atual) {
  const k = Math.round(diasEntre(atual, ini) / 7);
  if (k === 0) return "Esta semana";
  if (k === 1) return "Próxima semana";
  if (k === -1) return "Semana passada";
  return k > 1 ? `Daqui a ${k} semanas` : `Há ${-k} semanas`;
}

/* A semana em colunas, de segunda a domingo, uma semana por vez: as metas de
   cada dia com o tempo e a matéria, e no rodapé as horas de cada matéria.
   Dias que passaram mostram o que foi feito (e o que ficou para trás);
   hoje e os próximos, o que o motor planejou. Mover: arrastar (mouse) ou
   tocar na meta e depois no dia (celular e teclado); a meta movida fica
   fixada no dia e o resto se reorganiza em volta dela. */
export function Agenda({ v, somenteLeitura, texto }) {
  const { s, ind } = useApp();
  const visual = useVisualMateria();
  const [arrastando, setArrastando] = useState(null);
  const [sobre, setSobre] = useState(null);
  const [selecao, setSelecao] = useState(null); // { id, nome, de }
  const { executar, ocupado, erro } = useAcao();
  const alunoId = v.aluno.id;
  const hoje = v.hoje;
  const atual = inicioDaSemana(hoje);
  const fimHorizonte = somarDias(hoje, HORIZONTE_DIAS - 1);
  const ultima = inicioDaSemana(fimHorizonte);
  const primeiraComMeta = v.metas.reduce((x, m) => (m.dataPlanejada && m.dataPlanejada < x ? m.dataPlanejada : x), hoje);
  const primeira = [inicioDaSemana(primeiraComMeta), somarDias(atual, -7 * SEMANAS_ATRAS)].sort().pop();
  const [ini, setIni] = useState(atual);
  const semanaIni = ini < primeira ? primeira : ini > ultima ? ultima : ini;
  const fim = somarDias(semanaIni, 6);
  const datas = Array.from({ length: 7 }, (_, i) => somarDias(semanaIni, i));
  const porData = new Map(v.dias.map((d) => [d.data, d]));

  // o que cada dia mostra: feito (no dia em que foi feito), atrasado (no dia
  // planejado) e, de hoje em diante, o plano do motor
  const doDia = (data) => {
    if (data >= hoje) return porData.get(data)?.metas || [];
    const feitas = v.metas.filter((m) => m.status === "concluida" && m.concluidaEm === data);
    const atrasadas = v.metas.filter((m) => m.status === "pendente" && m.dataPlanejada === data);
    return [...feitas, ...atrasadas].map(v.detalhar);
  };
  const colunas = datas.map((data) => ({ data, metas: doDia(data), dia: porData.get(data) }));

  const resumo = resumoDaSemana(v.metas, semanaIni, fim, hoje);
  const leg = semanaIni === atual ? v.semana?.legado : null; // semana em que o sistema antigo ainda valia
  const metas = resumo.metas + (leg?.metas || 0);
  const cumpridas = resumo.cumpridas + (leg?.cumpridas || 0);
  const porMateria = new Map();
  colunas.forEach((c) => c.metas.forEach((m) => porMateria.set(m.materiaId, (porMateria.get(m.materiaId) || 0) + minutosDa(m))));
  const materias = [...porMateria.entries()].sort((a, b) => b[1] - a[1]);
  const totalSemana = materias.reduce((x, [, min]) => x + min, 0);

  const origem = selecao || arrastando;
  const mover = (id, para) => {
    setArrastando(null); setSobre(null); setSelecao(null);
    executar(() => s.metas.mover(alunoId, id, para));
  };
  const irPara = (novo) => setIni(novo < primeira ? primeira : novo > ultima ? ultima : novo);

  return (
    <section className="grade-semana" aria-labelledby="t-semana">
      <header className="grade-semana-topo">
        <div>
          <span className="grade-semana-nome">{nomeDaSemana(semanaIni, atual)}</span>
          <h2 id="t-semana">{diaEMes(semanaIni)} – {diaEMes(fim)}</h2>
          <p className="grade-semana-resumo num">
            <b>{cumpridas}</b> de <b>{metas}</b> {metas === 1 ? "meta cumprida" : "metas cumpridas"}
            {resumo.naoCumpridas > 0 && <span className="perigo"> · {resumo.naoCumpridas} {resumo.naoCumpridas === 1 ? "ficou" : "ficaram"} para trás</span>}
          </p>
        </div>
        <div className="grade-semana-nav">
          {v.fixadas > 0 && !somenteLeitura && semanaIni >= atual && (
            <Botao variante="vidro" tamanho="sm" icone={RotateCcw} disabled={ocupado} onClick={() => executar(() => s.metas.reorganizar(alunoId))}>Organizar de novo</Botao>
          )}
          <button type="button" className="botao-seta" onClick={() => irPara(somarDias(semanaIni, -7))} disabled={semanaIni <= primeira} aria-label="Semana anterior"><ChevronLeft aria-hidden="true" /></button>
          <button type="button" className="botao-seta" onClick={() => irPara(somarDias(semanaIni, 7))} disabled={semanaIni >= ultima} aria-label="Próxima semana"><ChevronRight aria-hidden="true" /></button>
          {semanaIni !== atual && <button type="button" className="botao-voltar-semana" onClick={() => setIni(atual)}>Voltar para esta semana</button>}
        </div>
      </header>
      {texto && !somenteLeitura && <p className="grade-semana-dica">{texto}</p>}
      <MensagemErro erro={erro} />

      <div className="grade-semana-dias">
        {colunas.map(({ data, metas: lista, dia }) => {
          const passado = data < hoje;
          const alem = data > fimHorizonte; // fora do horizonte do motor: ainda sem plano
          const alvo = !somenteLeitura && origem && !passado && !alem && origem.de !== data;
          const disponivel = dia?.disponivel ?? 0;
          const planejado = lista.reduce((x, m) => x + minutosDa(m), 0);
          const classes = ["gs-dia", data === hoje && "gs-dia--hoje", passado && "gs-dia--passado", alvo && (sobre === data || selecao) && "gs-dia--alvo", dia?.conflito && "gs-dia--conflito"].filter(Boolean).join(" ");
          return (
            <section key={data} className={classes} aria-label={`${diaLongo(data)}, ${fmtDataCurta(data)}`}
              onDragOver={(e) => { if (alvo) { e.preventDefault(); setSobre(data); } }}
              onDragLeave={() => setSobre(null)}
              onDrop={() => arrastando && alvo && mover(arrastando.id, data)}>
              <header className="gs-dia-topo">
                <span>{diaLongo(data)}</span>
                <b className="num">{fmtDataCurta(data)}</b>
                {data === hoje && <i>Hoje</i>}
              </header>
              {dia?.conflito && (
                <p className="gs-conflito"><TriangleAlert aria-hidden="true" />Revisões ({fmtMin(dia.conflito.minutosRevisoes)}) passam do dia</p>
              )}
              <div className="gs-dia-metas">
                {lista.map((m) => {
                  const cor = visual(m.materiaId).cor;
                  const materia = ind?.nomeMateria(m.materiaId);
                  const topico = m.partes?.[0]?.topicoId || m.topicoId;
                  const nome = topico ? ind?.nomeTopico(topico) : materia; // o tópico é o que se estuda
                  const feita = m.status === "concluida";
                  const atrasada = !feita && m.dataPlanejada < hoje;
                  const conteudo = (
                    <>
                      <strong className="gs-meta-titulo">{nome}</strong>
                      <span className="gs-meta-pe">
                        <span className="gs-materia">{materia}{ehRevisao(m) ? " · revisão" : ""}</span>
                        <span className="gs-meta-dir">
                          {feita ? <CheckCircle2 aria-label="feita" /> : atrasada ? <TriangleAlert aria-label="atrasada" /> : m.fixada ? <Pin aria-label="fixada" /> : null}
                          <span className="gs-tempo num">{fmtMin(minutosDa(m))}</span>
                        </span>
                      </span>
                    </>
                  );
                  const base = `gs-meta${feita ? " gs-meta--feita" : ""}${atrasada ? " gs-meta--atrasada" : ""}`;
                  if (feita || atrasada || somenteLeitura) return <div key={m.id} className={base} style={{ "--cor": cor }}>{conteudo}</div>;
                  const selecionada = selecao?.id === m.id;
                  return (
                    <button key={m.id} type="button" draggable disabled={ocupado}
                      className={`${base}${selecionada ? " gs-meta--selecionada" : ""}${arrastando?.id === m.id ? " gs-meta--arrastando" : ""}`}
                      style={{ "--cor": cor }} aria-pressed={selecionada}
                      aria-label={`${nome}, ${materia}, ${fmtMin(m.duracaoPlanejada)}. ${selecionada ? "Selecionada: escolha o dia" : "Levar para outro dia"}`}
                      onDragStart={() => { setSelecao(null); setArrastando({ id: m.id, de: data }); }}
                      onDragEnd={() => { setArrastando(null); setSobre(null); }}
                      onClick={() => setSelecao(selecionada ? null : { id: m.id, de: data, nome })}>
                      {conteudo}
                    </button>
                  );
                })}
                {lista.length === 0 && <p className="gs-vazio">{passado ? "Nada registrado" : alem ? "Planejado mais perto" : disponivel ? "Livre" : "Sem horário"}</p>}
                {selecao && alvo && (
                  <Botao variante="solido" tamanho="sm" className="gs-soltar" onClick={() => mover(selecao.id, data)}>Levar para cá</Botao>
                )}
              </div>
              {!passado && !alem && (
                <footer className={`gs-dia-rodape num${planejado > disponivel ? " txt-erro" : ""}`}>{fmtMin(planejado)} de {fmtMin(disponivel)}</footer>
              )}
            </section>
          );
        })}
      </div>

      {materias.length > 0 && (
        <ul className="grade-semana-materias" aria-label="Horas por matéria nesta semana">
          {materias.map(([id, min]) => (
            <li key={id} style={{ "--cor": visual(id).cor }}><span>{ind?.nomeMateria(id)}</span><b className="num">{fmtMin(min)}</b></li>
          ))}
          <li className="grade-semana-total"><span>Total</span><b className="num">{fmtMin(totalSemana)}</b></li>
        </ul>
      )}

      {selecao && (
        <div className="barra-mover" role="status">
          <Hand aria-hidden="true" width={18} height={18} />
          <span>Escolha o dia para <strong>{selecao.nome}</strong>. Ela fica fixada lá.</span>
          <Botao variante="vidro" tamanho="sm" onClick={() => setSelecao(null)}>Cancelar</Botao>
        </div>
      )}
    </section>
  );
}
