import { describe, expect, it } from "vitest";
import { acessoDe } from "./acesso.js";

const HOJE = "2026-12-01";
const aluno = (extra = {}) => ({ role: "aluno", ...extra });

describe("acesso por plano", () => {
  it("plano completo abre a mentoria e o banco", () => {
    expect(acessoDe(aluno({ assinatura: "completo" }), HOJE)).toMatchObject({ mentoria: true, banco: true });
  });

  it("só banco abre o banco e não a mentoria", () => {
    expect(acessoDe(aluno({ assinatura: "banco" }), HOJE)).toMatchObject({ mentoria: false, banco: true });
  });

  it("sem plano, ou com o prazo vencido, não abre nada", () => {
    expect(acessoDe(aluno({ assinatura: "nenhum" }), HOJE)).toMatchObject({ mentoria: false, banco: false });
    expect(acessoDe(aluno({ assinatura: "completo", assinaturaAte: "2026-11-30" }), HOJE)).toMatchObject({ mentoria: false, banco: false, expirado: true });
  });

  it("o prazo vale até o fim do último dia", () => {
    expect(acessoDe(aluno({ assinatura: "banco", assinaturaAte: HOJE }), HOJE)).toMatchObject({ banco: true, expirado: false });
  });

  it("aluno de antes dos planos continua com tudo", () => {
    expect(acessoDe(aluno(), HOJE)).toMatchObject({ assinatura: "completo", mentoria: true, banco: true });
    expect(acessoDe(aluno({ assinatura: "inventado" }), HOJE).assinatura).toBe("completo");
  });

  it("moderador vê tudo; sem usuário, nada", () => {
    expect(acessoDe({ role: "moderador" }, HOJE)).toMatchObject({ mentoria: true, banco: true });
    expect(acessoDe(null, HOJE)).toMatchObject({ mentoria: false, banco: false });
  });
});
