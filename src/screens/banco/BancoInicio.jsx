/* Início do banco: os dois caminhos (o banco com filtros e, em breve, as
   listas do professor) e um resumo do que o aluno já fez aqui. */

import { Link } from "react-router-dom";
import { ArrowRight, Bookmark, CheckCircle2, FileQuestion, ListChecks, Sparkles, Target } from "lucide-react";
import { useApp } from "../../state/AppContext.jsx";
import { useEstadoBanco, useEu, useQuestoesBanco, useTentativasBanco } from "../../state/hooks.js";
import { acessoDe } from "../../core/acesso.js";
import { desempenhoBanco } from "../../core/banco.js";
import { Carregando, Frase } from "../../ui/ui.jsx";
import { TEXTOS_BANCO } from "../../config/banco.js";
import { Peca } from "../aluno/Placar.jsx";

const T = TEXTOS_BANCO.inicio;

export function CabecalhoBanco({ icone, cor, titulo, texto, direita }) {
  return (
    <header className="cabecalho-banco">
      <Peca cor={cor} icone={icone} className="cabecalho-banco-peca" />
      <div>
        <h1><Frase texto={titulo} /></h1>
        {texto && <p>{texto}</p>}
      </div>
      {direita}
    </header>
  );
}

export default function BancoInicio() {
  const { usuario, hoje } = useApp();
  const eu = useEu();
  const questoes = useQuestoesBanco();
  const estado = useEstadoBanco(eu.id);
  const tentativas = useTentativasBanco(eu.id);
  if (!questoes || !estado || !tentativas) return <Carregando />;
  const acesso = acessoDe(usuario, hoje);
  const d = desempenhoBanco(tentativas);
  const salvas = Object.keys(estado.salvas).length;
  const numeros = [
    { k: "banco", icone: FileQuestion, valor: questoes.length, rotulo: questoes.length === 1 ? "questão no banco" : "questões no banco", cor: "#E2761B" },
    { k: "feitas", icone: CheckCircle2, valor: d.questoesDistintas, rotulo: d.questoesDistintas === 1 ? "questão respondida" : "questões respondidas", cor: "#4F5BEA" },
    { k: "acerto", icone: Target, valor: d.geral.pct == null ? "–" : `${String(d.geral.pct).replace(".", ",")}%`, rotulo: "de acerto", cor: "#1E8F63" },
    { k: "salvas", icone: Bookmark, valor: salvas, rotulo: salvas === 1 ? "questão salva" : "questões salvas", cor: "#C9405A" },
  ];

  return (
    <>
      <CabecalhoBanco icone={FileQuestion} cor="#E2761B" titulo={T.titulo} texto={T.texto} />

      <div className="banco-caminhos">
        <Link to="/banco/questoes" className="caminho" style={{ "--cor": "#E2761B" }}>
          <span className="caminho-arte" aria-hidden="true">{["A", "B", "C", "D", "E"].map((l, i) => <i key={l} data-certa={i === 2 || undefined}>{l}</i>)}</span>
          <strong>{T.livre.titulo}</strong>
          <span>{T.livre.texto}</span>
          <span className="caminho-ir">{T.livre.botao} <ArrowRight aria-hidden="true" /></span>
        </Link>
        <div className="caminho caminho--breve" style={{ "--cor": "#3B82C4" }} aria-disabled="true">
          <span className="caminho-arte caminho-arte--listas" aria-hidden="true"><ListChecks /><i /><i /><i /></span>
          <strong>{T.listas.titulo}</strong>
          <span>{T.listas.texto}</span>
          <span className="caminho-selo">{T.listas.selo}</span>
        </div>
      </div>

      <ul className="banco-numeros">
        {numeros.map((n) => (
          <li key={n.k} style={{ "--cor": n.cor }}>
            <n.icone aria-hidden="true" />
            <b className="num">{n.valor}</b>
            <span>{n.rotulo}</span>
          </li>
        ))}
      </ul>
      {d.geral.total > 0 && <p className="banco-nota"><Link to="/banco/desempenho">Ver o seu desempenho no banco <ArrowRight aria-hidden="true" /></Link></p>}

      <p className="banco-nota banco-nota--plano">
        {acesso.mentoria ? T.ligadoAoAprova : <Link to="/conheca"><Sparkles aria-hidden="true" />{T.conhecaPlano}</Link>}
      </p>
    </>
  );
}
