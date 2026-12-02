import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BANCAS, bancaDaProva, bancaDoArquivo, bancaPorId, etapaDaProva, etapaDoArquivo, organizarProvas, poliTitulo, validarBancaEtapa } from "./bancasProvas.js";

describe("catálogo de bancas", () => {
  it("ids únicos, logos existentes e etapas sem repetição", () => {
    expect(new Set(BANCAS.map((b) => b.id)).size).toBe(BANCAS.length);
    BANCAS.forEach((b) => {
      expect(existsSync(`public/${b.logo}`), `logo de ${b.nome}`).toBe(true);
      expect(new Set(b.etapas.map((e) => e.id)).size).toBe(b.etapas.length);
    });
  });
  it("tem as seis bancas pedidas e as etapas de cada uma", () => {
    expect(BANCAS.map((b) => b.id)).toEqual(["fuvest", "unicamp", "bahiana", "fgv", "insper", "enem"]);
    expect(bancaPorId("fuvest").etapas.map((e) => e.nome)).toEqual(["1ª fase", "2ª fase"]);
    expect(bancaPorId("enem").etapas.map((e) => e.id)).toEqual(["regular", "ppl", "aplicacao2", "aplicacao3"]);
    expect(bancaPorId("bahiana").etapas).toEqual([]);
  });
});

describe("banca e etapa de uma prova", () => {
  it("usa a escolhida; prova antiga cai na banca do exame; sem banca vai para 'outras'", () => {
    expect(bancaDaProva({ bancaId: "insper", vestibularId: "fgv_insper" }).id).toBe("insper");
    expect(bancaDaProva({ vestibularId: "fuvest" }).id).toBe("fuvest");
    expect(bancaDaProva({ vestibularId: "enem_med" }).id).toBe("enem");
    expect(bancaDaProva({ vestibularId: "fgv_insper" })).toBeNull();
    expect(bancaDaProva({ vestibularId: "unesp" })).toBeNull();
    expect(bancaDaProva({})).toBeNull();
  });
  it("a etapa só vale na banca da prova", () => {
    expect(etapaDaProva({ bancaId: "fuvest", etapaId: "fase2" }).nome).toBe("2ª fase");
    expect(etapaDaProva({ bancaId: "fuvest", etapaId: "ppl" })).toBeNull();
    expect(etapaDaProva({ vestibularId: "fuvest" })).toBeNull();
  });
  it("valida banca e etapa", () => {
    expect(validarBancaEtapa({ bancaId: "enem", etapaId: "ppl" }).erros).toEqual({});
    expect(validarBancaEtapa({ bancaId: "xx" }).erros.bancaId).toBeTruthy();
    expect(validarBancaEtapa({ bancaId: "fuvest", etapaId: "ppl" }).erros.etapaId).toBeTruthy();
    expect(validarBancaEtapa({ etapaId: "fase1" }).erros.etapaId).toBeTruthy();
    expect(validarBancaEtapa({}).erros).toEqual({});
  });
});

describe("organizar as provas na galeria", () => {
  const provas = [
    { id: "a", bancaId: "fuvest", etapaId: "fase1" }, { id: "b", bancaId: "fuvest", etapaId: "fase1" }, { id: "c", bancaId: "fuvest", etapaId: "fase2" },
    { id: "d", vestibularId: "fuvest" }, // antiga: sem etapa
    { id: "e", bancaId: "enem", etapaId: "ppl" }, { id: "f", bancaId: "bahiana" },
    { id: "g", vestibularId: "unesp" }, { id: "h", vestibularId: "fgv_insper" },
  ];
  it("conta por banca, por etapa e separa as sem etapa e as sem banca", () => {
    const { porBanca, outras } = organizarProvas(provas);
    const fuvest = porBanca.get("fuvest");
    expect(fuvest.total).toBe(4);
    expect(fuvest.porEtapa.get("fase1").map((p) => p.id)).toEqual(["a", "b"]);
    expect(fuvest.porEtapa.get("fase2").map((p) => p.id)).toEqual(["c"]);
    expect(fuvest.semEtapa.map((p) => p.id)).toEqual(["d"]);
    expect(porBanca.get("enem").porEtapa.get("ppl")).toHaveLength(1);
    expect(porBanca.get("bahiana").total).toBe(1);
    expect(porBanca.get("unicamp").total).toBe(0);
    expect(outras.map((p) => p.id)).toEqual(["g", "h"]);
    const total = [...porBanca.values()].reduce((x, g) => x + g.total, 0) + outras.length;
    expect(total).toBe(provas.length); // nenhuma prova some
  });
});

describe("palpite pelo nome do arquivo", () => {
  it("acha a banca", () => {
    expect(bancaDoArquivo("fuvest-2024-1a-fase.pdf").id).toBe("fuvest");
    expect(bancaDoArquivo("Unicamp 2023 prova Q.pdf").id).toBe("unicamp");
    expect(bancaDoArquivo("insper2022.pdf").id).toBe("insper");
    expect(bancaDoArquivo("FGV 2021.pdf").id).toBe("fgv");
    expect(bancaDoArquivo("simulado-geral.pdf")).toBeNull();
  });
  it("acha a etapa das fases", () => {
    const f = bancaPorId("fuvest");
    expect(etapaDoArquivo("fuvest-2024-1a-fase.pdf", f).id).toBe("fase1");
    expect(etapaDoArquivo("FUVEST 2024 primeira fase.pdf", f).id).toBe("fase1");
    expect(etapaDoArquivo("fuvest_2024_2a_fase_dia1.pdf", f).id).toBe("fase2");
    expect(etapaDoArquivo("fuvest 2024.pdf", f)).toBeNull();
    expect(etapaDoArquivo("bahiana 2024 1a fase.pdf", bancaPorId("bahiana"))).toBeNull(); // banca sem etapas
  });
  it("acha a etapa do ENEM", () => {
    const e = bancaPorId("enem");
    expect(etapaDoArquivo("enem-2023-ppl-dia1.pdf", e).id).toBe("ppl");
    expect(etapaDoArquivo("enem 2022 2a aplicacao.pdf", e).id).toBe("aplicacao2");
    expect(etapaDoArquivo("enem 2020 reaplicacao.pdf", e).id).toBe("aplicacao2");
    expect(etapaDoArquivo("ENEM 2021 3ª aplicação.pdf", e).id).toBe("aplicacao3");
    expect(etapaDoArquivo("enem 2018 regular dia 2.pdf", e).id).toBe("regular");
    expect(etapaDoArquivo("enem 2018 dia 2 prova verde.pdf", e)).toBeNull();
  });
});

describe("título sugerido", () => {
  it("escreve a etapa como se fala", () => {
    expect(poliTitulo("FUVEST 2024 1a Fase")).toBe("FUVEST 2024 1ª fase");
    expect(poliTitulo("Unicamp 2023 2 Fase")).toBe("Unicamp 2023 2ª fase");
    expect(poliTitulo("ENEM 2023 Ppl Dia 1")).toBe("ENEM 2023 PPL Dia 1");
    expect(poliTitulo("ENEM 2022 2a Aplicacao")).toBe("ENEM 2022 2ª aplicação");
    expect(poliTitulo("Enem 2020 Reaplicacao")).toBe("Enem 2020 Reaplicação");
    expect(poliTitulo("ENEM 2018 Dia 2 Prova Verde")).toBe("ENEM 2018 Dia 2 Prova Verde");
  });
});
