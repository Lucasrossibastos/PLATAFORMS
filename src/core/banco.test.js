import { describe, expect, it } from "vitest";
import { estruturaInicial, indiceEstrutura } from "./estrutura.js";
import {
  contarFiltros, contarPessoais, desempenhoBanco, FILTROS_VAZIOS, filtrarQuestoes, fmtSegundos, mudarCascata, normalizar, opcoesEmCascata, ordenarQuestoes,
  paginaDoIndice, paginar, podarCascata, resumoGabarito, situacaoQuestao, textoDoHtml,
} from "./banco.js";
import { QUESTOES_TESTE } from "../data/bancoTeste.js";

const ind = indiceEstrutura(estruturaInicial());
const Q = QUESTOES_TESTE.map(({ gabarito: _g, ...q }) => ({ ...q, texto: textoDoHtml(q.enunciado) }));
const f = (extra) => ({ ...FILTROS_VAZIOS, ...extra });
const ids = (lista) => lista.map((q) => q.id).sort();

describe("filtros do banco", () => {
  it("OU dentro do campo, E entre campos", () => {
    expect(ids(filtrarQuestoes(Q, f({ materias: ["fisica", "biologia"] })))).toEqual(["teste-01", "teste-02", "teste-06"]);
    expect(ids(filtrarQuestoes(Q, f({ materias: ["fisica"], dificuldades: ["facil"] })))).toEqual(["teste-02"]);
    expect(ids(filtrarQuestoes(Q, f({ vestibulares: ["enem"], anos: [2024] })))).toEqual(["teste-03"]);
  });

  it("busca no enunciado sem acento e com todas as palavras", () => {
    expect(ids(filtrarQuestoes(Q, f({ texto: "HEMACIAS hipertônica" })))).toEqual(["teste-06"]);
    expect(filtrarQuestoes(Q, f({ texto: "hemácias guerra" }))).toHaveLength(0);
  });

  it("filtros pessoais usam salvas e respostas do aluno", () => {
    const estado = { salvas: { "teste-03": "x" }, respostas: { "teste-01": { acertou: true }, "teste-02": { acertou: false } } };
    expect(ids(filtrarQuestoes(Q, f({ pessoais: ["acertei"] }), estado))).toEqual(["teste-01"]);
    expect(ids(filtrarQuestoes(Q, f({ pessoais: ["errei", "salvas"] }), estado))).toEqual(["teste-02", "teste-03"]);
    expect(filtrarQuestoes(Q, f({ pessoais: ["naoRespondidas"] }), estado).map((q) => q.id)).not.toContain("teste-01");
  });

  it("cascata: tópicos da disciplina e assuntos do tópico; tirar a disciplina tira o resto", () => {
    const op = opcoesEmCascata(ind, f({ materias: ["fisica"], topicos: ["fi1"] }));
    expect(op.topicos.every((t) => t.materiaId === "fisica")).toBe(true);
    expect(op.subtopicos.map((s) => s.id)).toContain("fi1-cinematica");
    expect(op.subtopicos.every((s) => s.topicoId === "fi1")).toBe(true);
    const podado = podarCascata(ind, f({ materias: ["biologia"], topicos: ["fi1"], subtopicos: ["fi1-cinematica"] }));
    expect(podado.topicos).toEqual([]);
    expect(podado.subtopicos).toEqual([]);
  });

  it("tirar a disciplina tira os tópicos e assuntos dela; tirar o tópico tira os assuntos dele", () => {
    const cheio = f({ materias: ["fisica", "biologia"], topicos: ["fi1", "bi1"], subtopicos: ["fi1-cinematica", "bi1-membrana"] });
    const semFisica = mudarCascata(ind, cheio, "materias", ["biologia"]);
    expect(semFisica).toMatchObject({ materias: ["biologia"], topicos: ["bi1"], subtopicos: ["bi1-membrana"] });
    const nada = mudarCascata(ind, f({ materias: ["fisica"], topicos: ["fi1"], subtopicos: ["fi1-dinamica"] }), "materias", []);
    expect(nada).toMatchObject({ materias: [], topicos: [], subtopicos: [] });
    expect(mudarCascata(ind, cheio, "topicos", ["bi1"]).subtopicos).toEqual(["bi1-membrana"]);
  });

  it("ordena do ano mais recente e pagina", () => {
    expect(ordenarQuestoes(Q)[0].ano).toBe(2024);
    const p = paginar(Q, 3, 4);
    expect(p).toMatchObject({ pagina: 3, paginas: 3, total: 10 });
    expect(p.itens).toHaveLength(2);
    expect(paginar([], 5, 10)).toMatchObject({ pagina: 1, paginas: 1, total: 0 });
  });

  it("conta os filtros ativos", () => {
    expect(contarFiltros(f({ materias: ["fisica"], anos: [2024, 2023], texto: " x " }))).toBe(4);
    expect(contarFiltros(FILTROS_VAZIOS)).toBe(0);
  });
});

describe("gabarito das questões", () => {
  const estado = {
    salvas: { b: "2026-11-30" },
    respostas: { a: { acertou: true, alternativa: "C" }, c: { acertou: false, alternativa: "A" } },
  };
  const lista = [{ id: "c" }, { id: "a" }, { id: "b" }];

  it("diz a situação de cada questão com a letra marcada", () => {
    expect(situacaoQuestao(estado, "a")).toEqual({ situacao: "certa", letra: "C" });
    expect(situacaoQuestao(estado, "c")).toEqual({ situacao: "errada", letra: "A" });
    expect(situacaoQuestao(estado, "b")).toEqual({ situacao: "branco", letra: null });
    expect(situacaoQuestao(undefined, "a").situacao).toBe("branco");
  });

  it("numera na ordem da lista e conta certas, erradas e em branco", () => {
    const r = resumoGabarito(lista, estado);
    expect(r.itens.map((x) => [x.numero, x.id, x.situacao, x.letra])).toEqual([[1, "c", "errada", "A"], [2, "a", "certa", "C"], [3, "b", "branco", null]]);
    expect([r.certas, r.erradas, r.branco]).toEqual([1, 1, 1]);
    expect(resumoGabarito([], estado)).toMatchObject({ itens: [], certas: 0, erradas: 0, branco: 0 });
  });

  it("acha a página de cada posição da lista", () => {
    expect([0, 9, 10, 19, 20].map((i) => paginaDoIndice(i, 10))).toEqual([1, 1, 2, 2, 3]);
    expect(paginaDoIndice(-1, 10)).toBe(1);
  });

  it("conta o que cada filtro pessoal traria", () => {
    expect(contarPessoais(lista, estado)).toEqual({ naoRespondidas: 1, salvas: 1, acertei: 1, errei: 1 });
    expect(contarPessoais(lista, {})).toEqual({ naoRespondidas: 3, salvas: 0, acertei: 0, errei: 0 });
  });
});

describe("desempenho do banco", () => {
  it("soma acerto, tempo e os cortes por matéria, dificuldade e confiança", () => {
    const T = [
      { questaoId: "a", materiaId: "fisica", dificuldade: "facil", confianca: "certeza", acertou: true, tempoSeg: 60 },
      { questaoId: "b", materiaId: "fisica", dificuldade: "media", confianca: "chute", acertou: false, tempoSeg: 120 },
      { questaoId: "a", materiaId: "fisica", dificuldade: "facil", confianca: "certeza", acertou: true, tempoSeg: 30 },
      { questaoId: "c", materiaId: "biologia", dificuldade: "dificil", confianca: "duvida", acertou: true, tempoSeg: 90 },
    ];
    const d = desempenhoBanco(T);
    expect(d.geral).toMatchObject({ total: 4, acertos: 3, erros: 1, pct: 75, tempoMedioSeg: 75 });
    expect(d.questoesDistintas).toBe(3);
    expect(d.porMateria[0]).toMatchObject({ id: "fisica", total: 3, acertos: 2 });
    expect(d.porConfianca.find((c) => c.id === "chute")).toMatchObject({ total: 1, acertos: 0 });
    expect(desempenhoBanco([]).geral.pct).toBeNull();
  });
});

describe("textos", () => {
  it("normaliza, extrai texto do HTML e formata segundos", () => {
    expect(normalizar("Ação É")).toBe("acao e");
    expect(textoDoHtml("<p>a <b>b</b></p><table><tr><td>1</td></tr></table>")).toBe("a b 1");
    expect(fmtSegundos(42)).toBe("42s");
    expect(fmtSegundos(125)).toBe("2min 05s");
  });
});
