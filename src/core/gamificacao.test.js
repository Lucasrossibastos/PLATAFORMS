import { describe, expect, it } from "vitest";
import { custoDoNivel, nivelDoXp, recadoDoDia, semanaDaOfensiva, XP, xpDasMetas, xpPorDia } from "./gamificacao.js";

describe("XP por dia", () => {
  it("soma minutos, questões, simulados e o bônus das metas concluídas no dia certo", () => {
    const dias = xpPorDia({
      sessoes: [{ data: "2026-12-01", minutos: 30 }, { data: "2026-12-01", minutos: 60 }, { data: "2026-11-30", minutos: 45 }],
      questoes: [{ data: "2026-12-01", total: 10, acertos: 7 }],
      simulados: [{ data: "2026-11-29", total: 90, acertos: 50 }],
      metas: [
        { status: "concluida", concluidaEm: "2026-12-01", dataPlanejada: "2026-11-30" },
        { status: "pendente", dataPlanejada: "2026-12-01" },
        { status: "dispensada", dataPlanejada: "2026-12-01" },
      ],
    });
    expect(dias.get("2026-12-01")).toBe(90 * XP.porMinuto + 10 * XP.porQuestao + XP.porMeta);
    expect(dias.get("2026-11-30")).toBe(45);
    expect(dias.get("2026-11-29")).toBe(180);
  });

  it("ignora valores inválidos e registros sem data", () => {
    const dias = xpPorDia({ sessoes: [{ data: "2026-12-01", minutos: -20 }, { data: null, minutos: 30 }], questoes: [{ data: "2026-12-01", total: "x" }] });
    expect(dias.size).toBe(0);
  });

  it("o alvo do dia é o tempo planejado das metas mais o bônus de cada uma", () => {
    expect(xpDasMetas([{ duracaoPlanejada: 60 }, { duracaoPlanejada: 30 }])).toBe(90 + 2 * XP.porMeta);
    expect(xpDasMetas([])).toBe(0);
  });
});

describe("nível", () => {
  it("cada nível custa 100 XP a mais que o anterior", () => {
    expect(custoDoNivel(1)).toBe(200);
    expect(custoDoNivel(2)).toBe(300);
    expect(nivelDoXp(0)).toMatchObject({ nivel: 1, noNivel: 0, proximo: 200, falta: 200, pct: 0 });
    expect(nivelDoXp(199)).toMatchObject({ nivel: 1, noNivel: 199 });
    expect(nivelDoXp(200)).toMatchObject({ nivel: 2, noNivel: 0, proximo: 300 });
    expect(nivelDoXp(650)).toMatchObject({ nivel: 3, noNivel: 150, proximo: 400, falta: 250, pct: 38 });
  });

  it("nunca volta: mais XP nunca dá nível menor", () => {
    let antes = 1;
    for (let xp = 0; xp < 30000; xp += 137) {
      const n = nivelDoXp(xp).nivel;
      expect(n).toBeGreaterThanOrEqual(antes);
      antes = n;
    }
  });
});

describe("ofensiva da semana", () => {
  it("lista segunda a domingo e marca o que já foi estudado", () => {
    const s = semanaDaOfensiva(new Set(["2026-11-30", "2026-12-01"]), "2026-12-02"); // quarta
    expect(s.map((d) => d.letra).join("")).toBe("STQQSSD");
    expect(s[0]).toMatchObject({ data: "2026-11-30", estudou: true, futuro: false });
    expect(s[2]).toMatchObject({ data: "2026-12-02", hoje: true, estudou: false });
    expect(s[6]).toMatchObject({ data: "2026-12-06", futuro: true });
  });
});

describe("recado do dia", () => {
  it("acompanha a parte do alvo já feita", () => {
    expect(recadoDoDia(0, 200).titulo).toBe("Hora de começar!");
    expect(recadoDoDia(50, 200).titulo).toBe("Bom começo!");
    expect(recadoDoDia(150, 200).titulo).toBe("Falta pouco!");
    expect(recadoDoDia(220, 200).titulo).toBe("Dia completo!");
    expect(recadoDoDia(0, 0).titulo).toBe("Dia livre");
    expect(recadoDoDia(40, 0).titulo).toBe("Dia extra!");
  });
});
