/* Placar do Dashboard: a ofensiva da semana e o recado do dia. Tudo sai dos
   registros que já existem (sessões, questões, simulados e metas); nada é
   gravado à parte. Mesmas regras para o aluno e para o painel do moderador. */

import { inicioDaSemana, somarDias } from "./datas.js";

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

/* Frase do anel do dia: minutos estudados hoje contra os das metas de hoje. */
export function recadoDoDia(feito, alvo) {
  if (!alvo) return feito ? { titulo: "Dia extra!", texto: "Sem metas hoje, e mesmo assim você estudou." } : { titulo: "Dia livre", texto: "Nenhuma meta hoje. Revise ou registre um estudo por fora." };
  const p = feito / alvo;
  if (p >= 1) return { titulo: "Dia completo!", texto: "Você cumpriu o tempo de hoje." };
  if (p >= 0.6) return { titulo: "Falta pouco!", texto: "Mais uma meta e o dia fecha." };
  if (p > 0) return { titulo: "Bom começo!", texto: "Siga pela próxima meta da lista." };
  return { titulo: "Hora de começar!", texto: "Comece pela primeira meta da lista." };
}
