/* Desempenho no banco de questões: o que o aluno respondeu aqui, por
   matéria, por dificuldade e pela confiança que ele declarou. Vale para os
   dois planos; no completo, essas respostas também vão alimentar o
   desempenho e as metas do Aprova+. */

import { Link } from "react-router-dom";
import { CheckCircle2, FileQuestion, RotateCcw, Target, TrendingUp, XCircle } from "lucide-react";
import { useApp } from "../../state/AppContext.jsx";
import { useEstadoBanco, useEu, useTentativasBanco } from "../../state/hooks.js";
import { CONFIANCAS, DIFICULDADES, desempenhoBanco } from "../../core/banco.js";
import { fmtDataCurta } from "../../core/datas.js";
import { useVisualMateria } from "../../ui/Areas.jsx";
import { Carregando, Vazio } from "../../ui/ui.jsx";
import { TEXTOS_BANCO } from "../../config/banco.js";
import { CabecalhoBanco } from "./BancoInicio.jsx";

const T = TEXTOS_BANCO.desempenho;
const fmtPct = (p) => (p == null ? "–" : `${String(p).replace(".", ",")}%`);

function Linhas({ itens, nome, cor }) {
  return (
    <ul className="barras-banco">
      {itens.map((x) => (
        <li key={x.id} style={{ "--cor": cor(x.id) }}>
          <span className="barras-banco-nome">{nome(x.id)}</span>
          <span className="barras-banco-trilho" aria-hidden="true"><i style={{ width: `${x.pct || 0}%` }} /></span>
          <span className="barras-banco-valor num"><b>{fmtPct(x.pct)}</b> {x.acertos}/{x.total}</span>
        </li>
      ))}
    </ul>
  );
}

export default function BancoDesempenho() {
  const { ind } = useApp();
  const eu = useEu();
  const tentativas = useTentativasBanco(eu.id);
  const estado = useEstadoBanco(eu.id);
  const visual = useVisualMateria();
  if (!tentativas || !estado || !ind) return <Carregando />;
  const d = desempenhoBanco(tentativas);
  const cabecalho = <CabecalhoBanco icone={TrendingUp} cor="#4F5BEA" titulo={T.titulo} texto={T.texto} />;
  if (!tentativas.length) {
    return (
      <>
        {cabecalho}
        <div className="cartao"><Vazio icone={FileQuestion} titulo={T.vazio.titulo} texto={T.vazio.texto} /></div>
        <p className="banco-nota"><Link className="btn btn--solido" to="/banco/questoes">{T.vazio.botao}</Link></p>
      </>
    );
  }
  const certeza = d.porConfianca.find((c) => c.id === "certeza");
  const chute = d.porConfianca.find((c) => c.id === "chute");
  // as que errou da última vez (o mesmo número do filtro "Que errei")
  const revisar = Object.values(estado.respostas).filter((r) => r.acertou === false).length;
  const numeros = [
    { k: "total", icone: FileQuestion, valor: d.geral.total, rotulo: `respostas em ${d.questoesDistintas} ${d.questoesDistintas === 1 ? "questão" : "questões"}`, cor: "#E2761B" },
    { k: "acerto", icone: Target, valor: fmtPct(d.geral.pct), rotulo: `de acerto (${d.geral.acertos} de ${d.geral.total})`, cor: "#1E8F63" },
    { k: "revisar", icone: RotateCcw, valor: revisar, rotulo: revisar === 1 ? "questão para revisar (errou da última vez)" : "questões para revisar (errou da última vez)", cor: "#D0453A" },
    { k: "certeza", icone: CheckCircle2, valor: fmtPct(certeza?.pct), rotulo: "de acerto quando tem certeza", cor: "#4F5BEA" },
  ];
  const corNeutra = () => "var(--acento)";

  return (
    <>
      {cabecalho}
      <ul className="banco-numeros">
        {numeros.map((n) => (
          <li key={n.k} style={{ "--cor": n.cor }}><n.icone aria-hidden="true" /><b className="num">{n.valor}</b><span>{n.rotulo}</span></li>
        ))}
      </ul>

      <div className="banco-desempenho-grade">
        <section className="cartao-jogo" aria-labelledby="d-materia">
          <h2 id="d-materia" className="cartao-jogo-titulo">Por matéria</h2>
          <Linhas itens={d.porMateria} nome={(id) => ind.nomeMateria(id)} cor={(id) => visual(id).cor} />
        </section>
        <section className="cartao-jogo" aria-labelledby="d-dif">
          <h2 id="d-dif" className="cartao-jogo-titulo">Por dificuldade</h2>
          <Linhas itens={d.porDificuldade} nome={(id) => DIFICULDADES.find((x) => x.id === id)?.nome} cor={corNeutra} />
          <h2 className="cartao-jogo-titulo cartao-jogo-titulo--2">Pela sua confiança</h2>
          <Linhas itens={d.porConfianca} nome={(id) => CONFIANCAS.find((x) => x.id === id)?.nome} cor={corNeutra} />
          {chute?.total > 0 && <p className="banco-nota">Quando chuta, você acerta {fmtPct(chute.pct)}. Questões chutadas valem revisar mesmo quando dão certo.</p>}
        </section>
      </div>

      <section className="cartao-jogo" aria-labelledby="d-ultimas">
        <h2 id="d-ultimas" className="cartao-jogo-titulo">Últimas respostas</h2>
        <ul className="ultimas-respostas">
          {tentativas.slice(0, 12).map((t) => (
            <li key={t.id}>
              {t.acertou ? <CheckCircle2 className="ok" aria-label="acertou" /> : <XCircle className="erro" aria-label="errou" />}
              <span><b>{ind.nomeTopico(t.topicoId)}</b> <small>{ind.nomeMateria(t.materiaId)}{t.vestibularId ? ` · ${ind.nomeVestibular(t.vestibularId)}` : ""}{t.ano ? ` ${t.ano}` : ""}</small></span>
              <small className="num">{fmtDataCurta(t.data)}</small>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
