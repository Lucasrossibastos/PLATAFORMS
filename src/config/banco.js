/* Textos e rótulos do banco de questões: edite à vontade. */

export const TEXTOS_BANCO = {
  inicio: {
    sobretitulo: "Banco de questões",
    titulo: "Treine com *questões* de vestibular",
    texto: "Filtre por matéria, tópico, dificuldade e prova. Cada resposta fica salva com o tempo e a sua confiança.",
    livre: { titulo: "Banco de questões", texto: "Monte o seu filtro e resolva no seu ritmo.", botao: "Começar" },
    listas: { titulo: "Listas de questões", texto: "Listas prontas do professor, por tópico e por prova.", selo: "Em breve" },
    ligadoAoAprova: "No plano completo, o que você resolve aqui entra no seu desempenho do Aprova+.",
    conhecaPlano: "Conheça o plano completo",
  },
  filtros: {
    estudar: "O que eu quero estudar",
    desafio: "Como é o meu desafio?",
    preferencias: "Preferências",
    disciplina: "Disciplina", topico: "Tópico", assunto: "Assunto",
    dificuldade: "Dificuldade", instituicao: "Instituição",
    busca: "Busca no enunciado", buscaDica: "Ex.: velocidade média",
    pessoais: "Filtros pessoais",
    todas: "Todas", todos: "Todos",
    redefinir: "Redefinir tudo", buscar: "Buscar questões",
  },
  resultados: {
    encontradas: (n) => (n === 1 ? "1 questão encontrada" : `${n} questões encontradas`),
    vazio: { titulo: "Nenhuma questão com esses filtros", texto: "Tire algum filtro ou redefina tudo." },
    padrao: "Padrão", dividido: "Dividido", porPagina: "Por página",
    divididoDica: "Duas questões lado a lado, como no caderno da prova",
  },
  gabarito: {
    titulo: "Gabarito das questões",
    certas: (n) => (n === 1 ? "certa" : "certas"),
    erradas: (n) => (n === 1 ? "errada" : "erradas"),
    branco: "em branco",
    recolher: "Recolher", mostrar: "Mostrar",
    voltar: "Voltar ao gabarito",
    rotulo: ({ numero, situacao, letra }) => (situacao === "branco" ? `Questão ${numero}: em branco`
      : `Questão ${numero}: ${situacao === "certa" ? "acertou" : "errou"}, marcou ${letra}`),
  },
  questao: {
    teste: "Questão de teste",
    confianca: "Quanto você tem certeza?",
    confirmar: "Confirmar resposta",
    acertou: "Você acertou!",
    errou: "Não foi dessa vez",
    resposta: (l) => `Resposta certa: ${l}`,
    comentario: "Resolução comentada",
    deNovo: "Responder de novo",
    salvar: "Salvar questão", salva: "Questão salva",
    jaRespondeu: (acertou) => (acertou ? "Você já acertou esta" : "Você já errou esta"),
  },
  desempenho: {
    sobretitulo: "Banco de questões",
    titulo: "Seu *desempenho* no banco",
    texto: "Tudo calculado das questões que você respondeu aqui.",
    vazio: { titulo: "Você ainda não respondeu nenhuma questão", texto: "Resolva algumas no banco e o seu desempenho aparece aqui.", botao: "Ir para as questões" },
  },
};
