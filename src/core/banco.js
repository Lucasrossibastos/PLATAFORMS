/* Banco de questões: regras puras (filtros, paginação e desempenho). A
   taxonomia é a mesma do Aprova+ (matéria → tópico → subtópico, que no banco
   se chamam disciplina → tópico → assunto) e os vestibulares são a mesma
   tabela: assim as respostas do banco podem entrar no desempenho e nas metas
   de quem tem o plano completo.

   bancoQuestoes/{id}   { status: "publicada" | "rascunho", teste, vestibularId, ano, materiaId, topicoId,
                          subtopicoId, dificuldade, enunciado (HTML), alternativas: [{ letra, html }], texto }
   bancoGabaritos/{id}  { correta: "A".."E", comentario (HTML) }
   bancoTentativas/{id} { alunoId, questaoId, alternativa, acertou, confianca, tempoSeg, em, + a taxonomia da questão }
   bancoAlunos/{uid}    { salvas: { questaoId: em }, respostas: { questaoId: { acertou, alternativa, em } } } */

export const LETRAS = ["A", "B", "C", "D", "E"];

export const DIFICULDADES = [
  { id: "facil", nome: "Fácil" },
  { id: "media", nome: "Média" },
  { id: "dificil", nome: "Difícil" },
];
export const nomeDificuldade = (id) => DIFICULDADES.find((d) => d.id === id)?.nome || "";

export const CONFIANCAS = [
  { id: "chute", nome: "Chutei" },
  { id: "duvida", nome: "Fiquei em dúvida" },
  { id: "certeza", nome: "Tenho certeza" },
];

export const FILTROS_PESSOAIS = [
  { id: "naoRespondidas", nome: "Não respondidas" },
  { id: "salvas", nome: "Salvas" },
  { id: "acertei", nome: "Que acertei" },
  { id: "errei", nome: "Que errei" },
];

export const POR_PAGINA = [10, 20, 50];

export const FILTROS_VAZIOS = Object.freeze({
  materias: [], topicos: [], subtopicos: [], dificuldades: [], vestibulares: [], anos: [], pessoais: [], texto: "",
});

// texto sem acento e em minúsculas, para a busca no enunciado
export const normalizar = (s) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// texto puro de um HTML (para a busca e para o leitor de tela)
export const textoDoHtml = (html) => String(html ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/* Opções em cascata: os tópicos das disciplinas escolhidas e os assuntos dos
   tópicos escolhidos (sem disciplina, todos). */
export function opcoesEmCascata(ind, filtros) {
  const materias = ind.materias;
  const topicos = (filtros.materias.length ? filtros.materias : materias.map((m) => m.id)).flatMap((id) => ind.topicosDaMateria(id));
  const daVez = filtros.topicos.length ? topicos.filter((t) => filtros.topicos.includes(t.id)) : topicos;
  const subtopicos = daVez.flatMap((t) => ind.subtopicosDoTopico(t.id));
  return { materias, topicos, subtopicos };
}

/* Tirar uma disciplina tira os tópicos e assuntos dela; tirar um tópico tira
   os assuntos dele. */
export function podarCascata(ind, filtros) {
  const { topicos, subtopicos } = opcoesEmCascata(ind, { ...filtros, topicos: [] });
  const validosT = new Set(topicos.map((t) => t.id));
  const f = { ...filtros, topicos: filtros.topicos.filter((id) => validosT.has(id)) };
  const validosS = new Set(opcoesEmCascata(ind, f).subtopicos.map((s) => s.id));
  return { ...f, subtopicos: filtros.subtopicos.filter((id) => validosS.has(id) && subtopicos.some((s) => s.id === id)) };
}

/* Muda um campo da cascata: o que sai leva junto o que dependia dele (tirar
   Física tira Mecânica e Cinemática; tirar Mecânica tira Cinemática). */
export function mudarCascata(ind, filtros, campo, valor) {
  const f = { ...filtros, [campo]: valor };
  if (campo === "materias") {
    const sairam = filtros.materias.filter((id) => !valor.includes(id));
    const delas = new Set(sairam.flatMap((id) => ind.topicosDaMateria(id).map((t) => t.id)));
    f.topicos = f.topicos.filter((id) => !delas.has(id));
  }
  if (campo === "materias" || campo === "topicos") {
    const sairam = filtros.topicos.filter((id) => !f.topicos.includes(id));
    const deles = new Set(sairam.flatMap((id) => ind.subtopicosDoTopico(id).map((x) => x.id)));
    f.subtopicos = f.subtopicos.filter((id) => !deles.has(id));
  }
  return podarCascata(ind, f);
}

/* Dentro de um campo, qualquer valor escolhido serve (OU); entre campos, todos
   valem (E). Os filtros pessoais usam o estado do aluno (salvas e respostas). */
export function filtrarQuestoes(questoes, filtros, estado = {}) {
  const f = { ...FILTROS_VAZIOS, ...filtros };
  const em = (lista, valor) => !lista.length || lista.includes(valor);
  const palavras = normalizar(f.texto).split(/\s+/).filter((p) => p.length > 1);
  const respostas = estado.respostas || {};
  const salvas = estado.salvas || {};
  const pessoal = (q) => {
    if (!f.pessoais.length) return true;
    const r = respostas[q.id];
    return f.pessoais.some((p) => (p === "naoRespondidas" && !r) || (p === "salvas" && !!salvas[q.id]) || (p === "acertei" && r?.acertou === true) || (p === "errei" && r?.acertou === false));
  };
  return questoes.filter((q) => em(f.materias, q.materiaId) && em(f.topicos, q.topicoId) && em(f.subtopicos, q.subtopicoId)
    && em(f.dificuldades, q.dificuldade) && em(f.vestibulares, q.vestibularId) && em(f.anos, q.ano)
    && (!palavras.length || palavras.every((p) => normalizar(q.texto).includes(p)))
    && pessoal(q));
}

// mais recentes primeiro (ano), depois a ordem de cadastro
export const ordenarQuestoes = (lista) => [...lista].sort((a, b) => (b.ano || 0) - (a.ano || 0) || String(a.id).localeCompare(String(b.id)));

export function paginar(lista, pagina, porPagina) {
  const paginas = Math.max(1, Math.ceil(lista.length / porPagina));
  const atual = Math.min(Math.max(1, pagina), paginas);
  return { itens: lista.slice((atual - 1) * porPagina, atual * porPagina), pagina: atual, paginas, total: lista.length };
}

/* Gabarito das questões encontradas: um item por questão, na ordem da lista.
   "branco" = sem resposta; "certa"/"errada" com a letra que o aluno marcou da
   última vez (a certa de quem errou só aparece ao responder: não estraga o
   "responder de novo"). */
export function situacaoQuestao(estado, questaoId) {
  const r = estado?.respostas?.[questaoId];
  if (!r) return { situacao: "branco", letra: null };
  return { situacao: r.acertou ? "certa" : "errada", letra: r.alternativa || null };
}

export function resumoGabarito(questoes, estado) {
  const itens = questoes.map((q, i) => ({ id: q.id, numero: i + 1, ...situacaoQuestao(estado, q.id) }));
  const conta = (s) => itens.filter((x) => x.situacao === s).length;
  return { itens, certas: conta("certa"), erradas: conta("errada"), branco: conta("branco") };
}

// em que página da lista está a questão de posição `indice` (0, 1, 2…)
export const paginaDoIndice = (indice, porPagina) => Math.floor(Math.max(0, indice) / porPagina) + 1;

// quantas questões do banco cada filtro pessoal traria sozinho
export const contarPessoais = (questoes, estado) =>
  Object.fromEntries(FILTROS_PESSOAIS.map((p) => [p.id, filtrarQuestoes(questoes, { pessoais: [p.id] }, estado).length]));

export const contarFiltros = (f) => ["materias", "topicos", "subtopicos", "dificuldades", "vestibulares", "anos", "pessoais"].reduce((x, k) => x + (f[k]?.length || 0), 0) + (String(f.texto || "").trim() ? 1 : 0);

/* Desempenho no banco: total, acerto, tempo e cortes por matéria,
   dificuldade e confiança (o que acerta com certeza e o que acerta no chute). */
export function desempenhoBanco(tentativas) {
  const soma = (lista) => {
    const total = lista.length;
    const acertos = lista.filter((t) => t.acertou).length;
    const tempo = lista.reduce((x, t) => x + (Number(t.tempoSeg) || 0), 0);
    return { total, acertos, erros: total - acertos, pct: total ? Math.round((acertos / total) * 1000) / 10 : null, tempoMedioSeg: total ? Math.round(tempo / total) : null };
  };
  const por = (campo, ids) => ids.map((id) => ({ id, ...soma(tentativas.filter((t) => t[campo] === id)) })).filter((x) => x.total);
  const materias = [...new Set(tentativas.map((t) => t.materiaId))];
  return {
    geral: soma(tentativas),
    porMateria: por("materiaId", materias).sort((a, b) => b.total - a.total),
    porDificuldade: por("dificuldade", DIFICULDADES.map((d) => d.id)),
    porConfianca: por("confianca", CONFIANCAS.map((c) => c.id)),
    questoesDistintas: new Set(tentativas.map((t) => t.questaoId)).size,
  };
}

export function fmtSegundos(seg) {
  const s = Math.max(0, Math.round(Number(seg) || 0));
  const m = Math.floor(s / 60);
  return m ? `${m}min ${String(s % 60).padStart(2, "0")}s` : `${s}s`;
}
