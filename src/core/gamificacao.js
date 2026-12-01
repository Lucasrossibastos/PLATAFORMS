/* Pontos (XP), nível e ofensiva do aluno. Tudo sai dos registros que já
   existem (sessões de estudo, metas concluídas, questões e simulados): nada
   é gravado à parte, então o placar não pode ser editado nem divergir do
   histórico. Mesmas regras para o aluno e para o painel do moderador. */

import { inicioDaSemana, somarDias } from "./datas.js";

export const XP = { porMinuto: 1, porQuestao: 2, porMeta: 20 };

const soma = (lista, f) => lista.reduce((x, y) => x + f(y), 0);
const inteiro = (n) => (Number.isFinite(Number(n)) && Number(n) > 0 ? Math.round(Number(n)) : 0);

/* XP ganho em cada dia: minuto estudado (metas e estudo por fora), questão
   resolvida (blocos e simulados) e meta concluída (bônus por fechar). */
export function xpPorDia({ sessoes = [], questoes = [], simulados = [], metas = [] } = {}) {
  const dias = new Map();
  const somar = (data, xp) => { if (data && xp) dias.set(data, (dias.get(data) || 0) + xp); };
  sessoes.forEach((s) => somar(s.data, inteiro(s.minutos) * XP.porMinuto));
  questoes.forEach((q) => somar(q.data, inteiro(q.total) * XP.porQuestao));
  simulados.forEach((s) => somar(s.data, inteiro(s.total) * XP.porQuestao));
  metas.forEach((m) => { if (m.status === "concluida") somar(m.concluidaEm, XP.porMeta); });
  return dias;
}

/* XP que as metas de um dia valem se todas forem cumpridas no tempo
   planejado: é o alvo do anel "XP de hoje". */
export const xpDasMetas = (metas = []) => soma(metas, (m) => inteiro(m.duracaoPlanejada) * XP.porMinuto + XP.porMeta);

/* Cada nível custa 100 XP a mais que o anterior: 200 para o 2, 300 para o
   3… Começo rápido, e o nível continua significando algo meses depois. */
export const custoDoNivel = (nivel) => 200 + 100 * (nivel - 1);

export function nivelDoXp(xp) {
  let nivel = 1;
  let resto = Math.max(0, Math.floor(xp || 0));
  while (resto >= custoDoNivel(nivel)) { resto -= custoDoNivel(nivel); nivel++; }
  const proximo = custoDoNivel(nivel);
  return { nivel, xp: Math.max(0, Math.floor(xp || 0)), noNivel: resto, proximo, falta: proximo - resto, pct: Math.round((resto / proximo) * 100) };
}

const LETRAS = ["S", "T", "Q", "Q", "S", "S", "D"]; // segunda a domingo
const NOMES = ["segunda", "terça", "quarta", "quinta", "sexta", "sábado", "domingo"];

/* Os sete dias da semana atual para a ofensiva: estudou, é hoje, ainda vem. */
export function semanaDaOfensiva(diasAtivos, hojeIso) {
  const ini = inicioDaSemana(hojeIso);
  return LETRAS.map((letra, i) => {
    const data = somarDias(ini, i);
    return { data, letra, nome: NOMES[i], estudou: diasAtivos.has(data), hoje: data === hojeIso, futuro: data > hojeIso };
  });
}

/* Frase do anel do dia, pela parte do alvo já feita. */
export function recadoDoDia(ganho, alvo) {
  if (!alvo) return ganho ? { titulo: "Dia extra!", texto: "Sem metas hoje, e mesmo assim você estudou." } : { titulo: "Dia livre", texto: "Nenhuma meta para hoje. Revise ou registre um estudo por fora." };
  const p = ganho / alvo;
  if (p >= 1) return { titulo: "Dia completo!", texto: "Você fechou o XP de hoje." };
  if (p >= 0.6) return { titulo: "Falta pouco!", texto: "Mais uma meta e o dia fecha." };
  if (p > 0) return { titulo: "Bom começo!", texto: "Siga pela próxima meta da lista." };
  return { titulo: "Hora de começar!", texto: "Todo progresso começa pela primeira meta." };
}
