/* Vitrine do plano completo (para quem tem só o banco de questões).
   Tudo aqui é texto de divulgação: edite à vontade. Os desenhos de cada bloco
   usam dados fixos de demonstração (não leem nada do aluno nem do Aprova+).
   mock: "metas" | "semana" | "flashcard" | "desempenho" | "mentor". */

export const VITRINE = {
  sobretitulo: "Plano completo",
  titulo: "Seu estudo inteiro *num lugar só*",
  texto: "Você já resolve questões no banco. No plano completo, cada questão vira parte de um plano: metas do dia, cronograma do seu vestibular e um professor acompanhando de perto.",
  blocos: [
    {
      id: "metas", mock: "metas",
      titulo: "Seu estudo todo metrificado, meta por meta",
      texto: "Todo dia você abre a plataforma e sabe o que estudar, por quanto tempo e o que já foi visto de cada tópico.",
    },
    {
      id: "cronograma", mock: "semana",
      titulo: "Cronograma por vestibular",
      texto: "A semana se monta sozinha a partir do edital da sua prova e do seu horário. Mudou a rotina? Arraste a meta para outro dia.",
    },
    {
      id: "revisao", mock: "flashcard",
      titulo: "Revisão espaçada e flashcards",
      texto: "As revisões aparecem no dia certo, antes de você esquecer, e os flashcards seguem o seu ritmo de memória.",
    },
    {
      id: "desempenho", mock: "desempenho",
      titulo: "Análise de desempenho por tópico",
      texto: "As questões do banco entram no seu desempenho: você vê onde está o gargalo e o que corrigir primeiro.",
    },
    {
      id: "mentores", mock: "mentor", selo: "Em breve",
      titulo: "Mentores de IA por matéria",
      texto: "Tire dúvidas a qualquer hora com um mentor que conhece o seu plano e o seu histórico.",
    },
  ],
  chamada: { titulo: "Quer o plano completo?", texto: "Deixe seu interesse e o professor fala com você para explicar como funciona.", botao: "Quero o plano completo" },
  obrigado: { titulo: "Recebemos seu interesse!", texto: "O professor vai falar com você pelo e-mail do seu cadastro. Enquanto isso, o banco de questões continua liberado." },
};
