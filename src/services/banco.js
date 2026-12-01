/* Banco de questões: as questões publicadas, o estado do aluno (salvas e
   última resposta de cada questão) e as tentativas. Cada resposta grava uma
   tentativa com a taxonomia da questão, para entrar no desempenho (e, no
   plano completo, nas metas) sem precisar cruzar coleções depois. */

import { carimbo, novoId, apagarCampo } from "../data/contrato.js";
import { CONFIANCAS, LETRAS } from "../core/banco.js";
import { ErroValidacao, recentesPrimeiro } from "./base.js";

const TEMPO_MAX_SEG = 3 * 3600;

export function servicoBanco(ctx) {
  const { repo } = ctx;
  return {
    // o aluno vê só as publicadas; o moderador vê todas
    observarQuestoes(cb) {
      ctx.exigir("usar:banco");
      const filtros = ctx.usuario.role === "moderador" ? [] : [["status", "==", "publicada"]];
      return repo.observar("bancoQuestoes", filtros, cb);
    },

    observarEstado(alunoId, cb) {
      ctx.exigir("ver:banco", { alunoId });
      return repo.observarDoc("bancoAlunos", alunoId, (d) => cb({ salvas: d?.salvas || {}, respostas: d?.respostas || {} }));
    },

    observarTentativas(alunoId, cb) {
      ctx.exigir("ver:banco", { alunoId });
      return repo.observar("bancoTentativas", [["alunoId", "==", alunoId]], (l) => cb([...l].sort(recentesPrimeiro("em"))));
    },

    async salvar(alunoId, questaoId, salva) {
      ctx.exigir("registrar:banco", { alunoId });
      await repo.mesclar("bancoAlunos", alunoId, { alunoId, salvas: { [questaoId]: salva ? ctx.hoje() : apagarCampo() } });
    },

    /* Responde: confere no gabarito, grava a tentativa e a última resposta
       da questão; devolve o resultado e o comentário. */
    async responder(alunoId, questao, { alternativa, confianca, tempoSeg }) {
      ctx.exigir("registrar:banco", { alunoId });
      const erros = {};
      if (!LETRAS.includes(alternativa)) erros.alternativa = "Escolha uma alternativa.";
      if (!CONFIANCAS.some((c) => c.id === confianca)) erros.confianca = "Diga o quanto tem certeza.";
      if (Object.keys(erros).length) throw new ErroValidacao(erros);
      const gabarito = await repo.obter("bancoGabaritos", questao.id);
      if (!gabarito?.correta) throw new ErroValidacao({ questao: "Esta questão ainda não tem gabarito." });
      const acertou = alternativa === gabarito.correta;
      const data = ctx.hoje();
      const { materiaId, topicoId, subtopicoId, vestibularId, ano, dificuldade } = questao;
      await repo.lote([
        {
          tipo: "criar", colecao: "bancoTentativas", id: novoId(),
          dados: {
            alunoId, questaoId: questao.id, alternativa, acertou, confianca, data, em: carimbo(),
            tempoSeg: Math.min(TEMPO_MAX_SEG, Math.max(0, Math.round(Number(tempoSeg) || 0))),
            materiaId, topicoId: topicoId || null, subtopicoId: subtopicoId || null, vestibularId: vestibularId || null, ano: ano || null, dificuldade: dificuldade || null,
          },
        },
        { tipo: "mesclar", colecao: "bancoAlunos", id: alunoId, dados: { alunoId, respostas: { [questao.id]: { acertou, alternativa, data } } } },
      ]);
      return { acertou, correta: gabarito.correta, comentario: gabarito.comentario || "" };
    },

    // clique em "Quero o plano completo" (para medir a conversão)
    async registrarInteresse(origem = "vitrine") {
      ctx.exigir("registrar:interesse");
      const u = ctx.usuario;
      await repo.criar("interesses", { alunoId: u.uid, nome: u.nome || "", email: u.email || "", assinatura: u.assinatura || null, origem, data: ctx.hoje(), em: carimbo() });
    },

    observarInteresses(cb) {
      ctx.exigir("gerenciar:alunos");
      return repo.observar("interesses", [], (l) => cb([...l].sort(recentesPrimeiro("em"))));
    },
  };
}
