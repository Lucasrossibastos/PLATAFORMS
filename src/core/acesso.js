/* Planos de acesso do aluno: o completo (Aprova+ com a mentoria e o banco de
   questões) e o só banco. Fica no cadastro do aluno (usuarios/{uid}):
   assinatura ("completo" | "banco" | "nenhum") e assinaturaAte (data ISO ou
   vazio = sem prazo). Só o moderador muda (firestore.rules). */

export const ASSINATURAS = [
  { id: "completo", nome: "Plano completo", descricao: "Aprova+ (mentoria) e banco de questões" },
  { id: "banco", nome: "Banco de questões", descricao: "Só o banco de questões" },
  { id: "nenhum", nome: "Sem plano", descricao: "Sem acesso até contratar" },
];

// alunos cadastrados antes dos planos continuam com tudo o que já tinham
export const ASSINATURA_PADRAO = "completo";

export const nomeDaAssinatura = (id) => ASSINATURAS.find((a) => a.id === id)?.nome || "";

/* O que o usuário pode abrir hoje. Moderador vê tudo. */
export function acessoDe(usuario, hojeIso) {
  if (!usuario) return { assinatura: null, ate: null, expirado: false, mentoria: false, banco: false };
  if (usuario.role === "moderador") return { assinatura: "moderador", ate: null, expirado: false, mentoria: true, banco: true };
  const assinatura = ASSINATURAS.some((a) => a.id === usuario.assinatura) ? usuario.assinatura : ASSINATURA_PADRAO;
  const ate = usuario.assinaturaAte || null;
  const expirado = !!ate && !!hojeIso && ate < hojeIso;
  const vale = !expirado && assinatura !== "nenhum";
  return { assinatura, ate, expirado, mentoria: vale && assinatura === "completo", banco: vale && (assinatura === "completo" || assinatura === "banco") };
}
