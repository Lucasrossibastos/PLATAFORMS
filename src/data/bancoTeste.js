/* Questões de TESTE do banco (escritas para validar as telas, não vêm de
   provas reais): todas com teste: true, que aparece no cartão. Uma tem
   tabela, outra tem imagem; a última é rascunho e não pode aparecer para o
   aluno. A instalação de demonstração cria estas; o moderador apaga quando
   começar a cadastrar as verdadeiras. */

import { textoDoHtml } from "../core/banco.js";

const alt = (...htmls) => htmls.map((html, i) => ({ letra: "ABCDE"[i], html }));

export const QUESTOES_TESTE = [
  {
    id: "teste-01", vestibularId: "fuvest", ano: 2024, materiaId: "fisica", topicoId: "fi1", subtopicoId: "fi1-cinematica", dificuldade: "media",
    enunciado: "<p>Um ciclista percorre os primeiros 6 km de um trajeto a 18 km/h e os 6 km seguintes a 12 km/h.</p><p>A velocidade escalar média no trajeto todo é</p>",
    alternativas: alt("14,4 km/h", "15,0 km/h", "15,6 km/h", "13,8 km/h", "16,0 km/h"),
    gabarito: { correta: "A", comentario: "<p>Os tempos são 6/18 = 1/3 h e 6/12 = 1/2 h, somando 5/6 h. A média é a distância total sobre o tempo total: 12 ÷ (5/6) = <b>14,4 km/h</b>. Não é a média das velocidades (15 km/h), porque o ciclista passa mais tempo no trecho lento.</p>" },
  },
  {
    id: "teste-02", vestibularId: "unicamp", ano: 2023, materiaId: "fisica", topicoId: "fi1", subtopicoId: "fi1-dinamica", dificuldade: "facil",
    enunciado: "<p>Um bloco de 4 kg, sobre uma superfície horizontal sem atrito, recebe uma força resultante horizontal de 10 N.</p><p>A aceleração do bloco vale</p>",
    alternativas: alt("0,4 m/s<sup>2</sup>", "2,5 m/s<sup>2</sup>", "4,0 m/s<sup>2</sup>", "10 m/s<sup>2</sup>", "40 m/s<sup>2</sup>"),
    gabarito: { correta: "B", comentario: "<p>Pela segunda lei de Newton, F = m·a, então a = 10 ÷ 4 = <b>2,5 m/s<sup>2</sup></b>.</p>" },
  },
  {
    id: "teste-03", vestibularId: "enem", ano: 2024, materiaId: "matematica", topicoId: "a1", subtopicoId: "a1-funcao-afim", dificuldade: "facil",
    enunciado: "<p>Uma locadora cobra R$ 40,00 fixos mais R$ 0,80 por quilômetro rodado. Uma cliente pagou R$ 120,00 no total.</p><p>Quantos quilômetros ela rodou?</p>",
    alternativas: alt("64 km", "80 km", "100 km", "120 km", "150 km"),
    gabarito: { correta: "C", comentario: "<p>O valor é uma função afim: P(x) = 40 + 0,8x. De 120 = 40 + 0,8x vem 0,8x = 80 e <b>x = 100 km</b>.</p>" },
  },
  {
    id: "teste-04", vestibularId: "enem", ano: 2023, materiaId: "matematica", topicoId: "e1", subtopicoId: "e1-media-moda-mediana", dificuldade: "media",
    enunciado: "<p>O gráfico mostra quantos livros um grupo de leitura terminou em cada mês do primeiro semestre.</p><p><img src=\"./banco-teste/livros-por-mes.svg\" alt=\"Gráfico de barras: janeiro 3, fevereiro 5, março 4, abril 6, maio 2 e junho 4 livros.\" width=\"520\"></p><p>A média mensal de livros terminados no semestre foi</p>",
    alternativas: alt("3", "3,5", "4", "4,5", "5"),
    gabarito: { correta: "C", comentario: "<p>Somando 3 + 5 + 4 + 6 + 2 + 4 = 24 livros em 6 meses: a média é <b>24 ÷ 6 = 4</b>.</p>" },
  },
  {
    id: "teste-05", vestibularId: "unesp", ano: 2024, materiaId: "quimica", topicoId: "qu1", subtopicoId: "qu1-cinetica", dificuldade: "dificil",
    enunciado: "<p>Para a reação A + B → produtos, mediu-se a velocidade inicial em três experimentos, na mesma temperatura:</p>"
      + "<table><thead><tr><th>Experimento</th><th>[A] (mol/L)</th><th>[B] (mol/L)</th><th>Velocidade inicial (mol·L<sup>−1</sup>·s<sup>−1</sup>)</th></tr></thead>"
      + "<tbody><tr><td>1</td><td>0,10</td><td>0,10</td><td>2,0 × 10<sup>−3</sup></td></tr><tr><td>2</td><td>0,20</td><td>0,10</td><td>8,0 × 10<sup>−3</sup></td></tr><tr><td>3</td><td>0,10</td><td>0,20</td><td>4,0 × 10<sup>−3</sup></td></tr></tbody></table>"
      + "<p>A lei de velocidade compatível com os dados é</p>",
    alternativas: alt("v = k[A][B]", "v = k[A]<sup>2</sup>[B]", "v = k[A][B]<sup>2</sup>", "v = k[A]<sup>2</sup>", "v = k[A]<sup>2</sup>[B]<sup>2</sup>"),
    gabarito: { correta: "B", comentario: "<p>Do experimento 1 para o 2, [A] dobra e a velocidade quadruplica: ordem <b>2 em A</b>. Do 1 para o 3, [B] dobra e a velocidade dobra: ordem <b>1 em B</b>. Logo, v = k[A]<sup>2</sup>[B].</p>" },
  },
  {
    id: "teste-06", vestibularId: "fuvest", ano: 2023, materiaId: "biologia", topicoId: "bi1", subtopicoId: "bi1-membrana", dificuldade: "media",
    enunciado: "<p>Hemácias foram colocadas numa solução muito mais concentrada que o seu citoplasma (solução hipertônica).</p><p>Depois de alguns minutos, espera-se que as células</p>",
    alternativas: alt("inchem e se rompam, pela entrada de água.", "murchem, pela saída de água por osmose.", "mantenham o volume, porque a membrana é impermeável à água.", "inchem, pela entrada de sais por difusão.", "murchem, pela saída de água por transporte ativo."),
    gabarito: { correta: "B", comentario: "<p>Na osmose, a água passa do meio menos concentrado para o mais concentrado. Como o meio externo é hipertônico, a água sai da célula e a hemácia <b>murcha</b> (crenação), sem gasto de energia.</p>" },
  },
  {
    id: "teste-07", vestibularId: "fuvest", ano: 2022, materiaId: "historia", topicoId: "h2", subtopicoId: "h2-estado-novo", dificuldade: "media",
    enunciado: "<p>O Estado Novo (1937–1945) é um período da história do Brasil marcado, entre outros aspectos,</p>",
    alternativas: alt("pela ampla liberdade partidária.", "pela centralização do poder no Executivo e pela censura.", "pelo fortalecimento dos governos estaduais.", "por eleições diretas para presidente.", "pelo fim da legislação trabalhista."),
    gabarito: { correta: "B", comentario: "<p>Com a Constituição de 1937, Vargas fechou o Congresso, extinguiu os partidos e criou o DIP, responsável pela propaganda e pela <b>censura</b>: o poder se concentrou no Executivo.</p>" },
  },
  {
    id: "teste-08", vestibularId: "unicamp", ano: 2024, materiaId: "linguagens", topicoId: "p1", subtopicoId: "p1-concordancia", dificuldade: "dificil",
    enunciado: "<p>Assinale a frase em que a concordância verbal segue a norma-padrão.</p>",
    alternativas: alt("Fazem dois anos que estudo para o vestibular.", "Houveram muitas dúvidas na prova.", "Faz dois anos que estudo para o vestibular.", "Existe muitas dúvidas na prova.", "Devem haver soluções simples."),
    gabarito: { correta: "C", comentario: "<p>Indicando tempo decorrido, <i>fazer</i> é impessoal e fica no singular: <b>faz dois anos</b>. <i>Haver</i> no sentido de existir também é impessoal (houve dúvidas; deve haver soluções), e <i>existir</i> concorda com o sujeito (existem dúvidas).</p>" },
  },
  {
    id: "teste-09", vestibularId: "enem", ano: 2022, materiaId: "geografia", topicoId: "g1", subtopicoId: "g1-guerra-fria", dificuldade: "facil",
    enunciado: "<p>A Guerra Fria (1947–1991) foi a disputa de influência entre dois blocos, liderados</p>",
    alternativas: alt("pelos Estados Unidos e pela União Soviética.", "pelo Reino Unido e pela França.", "pela China e pelo Japão.", "pela Alemanha e pela Itália.", "pelo Brasil e pela Argentina."),
    gabarito: { correta: "A", comentario: "<p>O mundo se dividiu entre o bloco capitalista, liderado pelos <b>Estados Unidos</b>, e o socialista, liderado pela <b>União Soviética</b>, sem confronto militar direto entre os dois.</p>" },
  },
  {
    id: "teste-10", status: "rascunho", vestibularId: "fuvest", ano: 2024, materiaId: "quimica", topicoId: "qu1", subtopicoId: "qu1-termoquimica", dificuldade: "media",
    enunciado: "<p>(Rascunho) Uma reação que libera calor para o ambiente é chamada de</p>",
    alternativas: alt("endotérmica.", "exotérmica.", "isotérmica.", "adiabática.", "isobárica."),
    gabarito: { correta: "B", comentario: "<p>Reação exotérmica: libera calor (ΔH &lt; 0).</p>" },
  },
];

/* As operações que gravam as questões de teste (questão e gabarito separados:
   o aluno só lê o gabarito ao responder). */
export function opsQuestoesTeste(agoraIso) {
  return QUESTOES_TESTE.flatMap(({ id, gabarito, status = "publicada", ...q }) => [
    { tipo: "definir", colecao: "bancoQuestoes", id, dados: { ...q, status, teste: true, texto: textoDoHtml(`${q.enunciado} ${q.alternativas.map((a) => a.html).join(" ")}`), criadoEm: agoraIso } },
    { tipo: "definir", colecao: "bancoGabaritos", id, dados: { ...gabarito, teste: true } },
  ]);
}
