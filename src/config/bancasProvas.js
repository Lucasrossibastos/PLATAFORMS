/* Bancas da galeria de provas (Simulados): cada uma vira um quadrado com a
   logo; dentro dela, as etapas viram outros quadrados. Edite à vontade:
   - id: não mude depois que houver provas (a prova guarda o id da banca e da etapa)
   - vestibularId: o exame do desempenho em que o simulado desta banca conta
   - cor: o tom do quadrado
   - logo: arquivo em public/logos (sem logo, o quadrado mostra o nome)
   - etapas: vazio = a banca abre direto nas provas
     (sigla é o destaque do quadrado; legenda, a linha pequena embaixo) */

export const BANCAS = [
  {
    id: "fuvest", nome: "FUVEST", vestibularId: "fuvest", cor: "#C0762B", logo: "logos/fuvest.png",
    etapas: [
      { id: "fase1", nome: "1ª fase", sigla: "1ª", legenda: "fase" },
      { id: "fase2", nome: "2ª fase", sigla: "2ª", legenda: "fase" },
    ],
  },
  {
    id: "unicamp", nome: "Unicamp", vestibularId: "unicamp", cor: "#C8262F", logo: "logos/unicamp.png",
    etapas: [
      { id: "fase1", nome: "1ª fase", sigla: "1ª", legenda: "fase" },
      { id: "fase2", nome: "2ª fase", sigla: "2ª", legenda: "fase" },
    ],
  },
  { id: "bahiana", nome: "Bahiana", vestibularId: "bahiana", cor: "#1E7A45", logo: "logos/bahiana.png", etapas: [] },
  { id: "fgv", nome: "FGV", vestibularId: "fgv_insper", cor: "#2B3F7A", logo: "logos/fgv.png", etapas: [] },
  { id: "insper", nome: "Insper", vestibularId: "fgv_insper", cor: "#3A3A44", logo: "logos/insper.png", etapas: [] },
  {
    id: "enem", nome: "ENEM", vestibularId: "enem", cor: "#1F6FB5", logo: "logos/enem.png",
    etapas: [
      { id: "regular", nome: "Aplicação regular", sigla: "Regular", legenda: "1ª aplicação" },
      { id: "ppl", nome: "PPL", sigla: "PPL", legenda: "privados de liberdade" },
      { id: "aplicacao2", nome: "2ª aplicação", sigla: "2ª", legenda: "aplicação" },
      { id: "aplicacao3", nome: "3ª aplicação", sigla: "3ª", legenda: "aplicação" },
    ],
  },
];

// Provas cadastradas antes das bancas só têm o exame (vestibularId): este é o
// quadrado em que elas aparecem. Exame sem quadrado (UNESP, FGV/INSPER, ENEM
// MED…) cai em "Outras provas" até o moderador escolher a banca na prova.
export const BANCA_DO_EXAME = { fuvest: "fuvest", unicamp: "unicamp", bahiana: "bahiana", enem: "enem", enem_med: "enem" };

export const OUTRAS = { id: "outras", nome: "Outras provas", cor: "#6B7280" };
