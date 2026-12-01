import { describe, expect, it } from "vitest";
import { recadoDoDia, semanaDaOfensiva } from "./placar.js";

describe("ofensiva da semana", () => {
  it("lista segunda a domingo e marca o que já foi estudado", () => {
    const s = semanaDaOfensiva(new Set(["2026-11-30", "2026-12-01"]), "2026-12-02"); // quarta
    expect(s.map((d) => d.letra).join("")).toBe("STQQSSD");
    expect(s[0]).toMatchObject({ data: "2026-11-30", estudou: true, futuro: false });
    expect(s[2]).toMatchObject({ data: "2026-12-02", hoje: true, estudou: false });
    expect(s[6]).toMatchObject({ data: "2026-12-06", futuro: true });
  });

  it("no domingo, a semana ainda é a que começou na segunda", () => {
    const s = semanaDaOfensiva(new Set(), "2026-12-06");
    expect(s[0].data).toBe("2026-11-30");
    expect(s[6]).toMatchObject({ data: "2026-12-06", hoje: true, futuro: false });
  });
});

describe("recado do dia", () => {
  it("acompanha a parte do tempo de hoje já feita", () => {
    expect(recadoDoDia(0, 240).titulo).toBe("Hora de começar!");
    expect(recadoDoDia(60, 240).titulo).toBe("Bom começo!");
    expect(recadoDoDia(180, 240).titulo).toBe("Falta pouco!");
    expect(recadoDoDia(250, 240).titulo).toBe("Dia completo!");
    expect(recadoDoDia(0, 0).titulo).toBe("Dia livre");
    expect(recadoDoDia(40, 0).titulo).toBe("Dia extra!");
  });
});
