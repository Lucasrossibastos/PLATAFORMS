/* Galeria de provas: em que quadrado (banca) e subquadrado (etapa) cada prova
   aparece, as contagens de cada um e o palpite da banca e da etapa pelo nome
   do arquivo. Só regras puras; o catálogo está em config/bancasProvas.js. */

import { BANCAS, BANCA_DO_EXAME, OUTRAS } from "../config/bancasProvas.js";

export { BANCAS, OUTRAS };

export const bancaPorId = (id) => BANCAS.find((b) => b.id === id) || null;
export const etapaPorId = (banca, id) => banca?.etapas.find((e) => e.id === id) || null;

/* A banca de uma prova: a escolhida; sem ela (prova antiga), a do exame. */
export function bancaDaProva(prova) {
  return bancaPorId(prova?.bancaId) || bancaPorId(BANCA_DO_EXAME[prova?.vestibularId]) || null;
}

// a etapa só vale se existir na banca da prova
export const etapaDaProva = (prova) => etapaPorId(bancaDaProva(prova), prova?.etapaId);

/* Valida a banca e a etapa de uma prova nova ou editada. Devolve os erros por
   campo e o exame (vestibularId) que a banca implica. */
export function validarBancaEtapa({ bancaId, etapaId }) {
  const erros = {};
  const banca = bancaId ? bancaPorId(bancaId) : null;
  if (bancaId && !banca) erros.bancaId = "Banca inválida.";
  if (etapaId && !etapaPorId(banca, etapaId)) erros.etapaId = banca ? "Etapa inválida para esta banca." : "Escolha a banca antes da etapa.";
  return { erros, banca, etapa: etapaPorId(banca, etapaId) };
}

/* Provas agrupadas para a galeria: por banca (com as etapas e as sem etapa) e
   as que não cabem em nenhuma banca. Cada lista mantém a ordem recebida. */
export function organizarProvas(provas) {
  const porBanca = new Map(BANCAS.map((b) => [b.id, { banca: b, total: 0, semEtapa: [], porEtapa: new Map(b.etapas.map((e) => [e.id, []])) }]));
  const outras = [];
  provas.forEach((p) => {
    const banca = bancaDaProva(p);
    if (!banca) { outras.push(p); return; }
    const g = porBanca.get(banca.id);
    g.total += 1;
    const etapa = etapaDaProva(p);
    if (etapa) g.porEtapa.get(etapa.id).push(p); else g.semEtapa.push(p);
  });
  return { porBanca, outras };
}

/* ---------- palpite pelo nome do arquivo ---------- */

const simples = (t) => ` ${String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\.pdf$/, "").replace(/([a-z])(\d)/g, "$1 $2").replace(/[^a-z0-9]+/g, " ").trim()} `;
const tem = (alvo, ...palavras) => palavras.some((p) => alvo.includes(` ${p} `));
// "2a fase", "segunda fase" ou "fase 2": o número colado na palavra (o "dia1" de um arquivo não conta)
const ordem = (alvo, palavra, n, ordinal) => new RegExp(` (${n}a?|${ordinal}) ${palavra} | ${palavra} ${n} `).test(alvo);

export function bancaDoArquivo(nome) {
  const alvo = simples(nome);
  return BANCAS.find((b) => tem(alvo, simples(b.nome).trim())) || null;
}

export function etapaDoArquivo(nome, banca) {
  if (!banca?.etapas.length) return null;
  const alvo = simples(nome);
  let id = null;
  if (banca.id === "enem") {
    if (tem(alvo, "ppl")) id = "ppl";
    else if (tem(alvo, "reaplicacao") || ordem(alvo, "aplicacao", 2, "segunda")) id = "aplicacao2";
    else if (ordem(alvo, "aplicacao", 3, "terceira")) id = "aplicacao3";
    else if (tem(alvo, "regular") || ordem(alvo, "aplicacao", 1, "primeira")) id = "regular";
  } else if (ordem(alvo, "fase", 1, "primeira")) id = "fase1";
  else if (ordem(alvo, "fase", 2, "segunda")) id = "fase2";
  return etapaPorId(banca, id);
}

/* Capricha o título sugerido pelo nome do arquivo: "1a Fase" → "1ª fase",
   "2a Aplicacao" → "2ª aplicação", "Ppl" → "PPL". */
export function poliTitulo(titulo) {
  return String(titulo)
    .replace(/\b([123])a?\s+fase\b/gi, "$1ª fase")
    .replace(/\b([123])a?\s+aplica[cç][aã]o\b/gi, "$1ª aplicação")
    .replace(/\breaplica[cç][aã]o\b/gi, "Reaplicação")
    .replace(/\bppl\b/gi, "PPL");
}
