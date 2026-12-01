/* Depois de entrar, o aluno escolhe a área: o Aprova+ (mentoria) ou o banco
   de questões. O que o plano não inclui aparece com cadeado e leva à vitrine
   do plano completo. Textos, cores e fotos são do moderador (Textos e
   aparência → Escolha da plataforma). */

import { Link } from "react-router-dom";
import { ArrowRight, CalendarCheck, FileQuestion, Lock, LogOut, Moon, Sun, Target } from "lucide-react";
import { useApp } from "../state/AppContext.jsx";
import { useArquivoUrl, useConfigTextos } from "../state/hooks.js";
import { useTema } from "../state/tema.js";
import { acessoDe } from "../core/acesso.js";
import { fmtDataLonga } from "../core/datas.js";
import { ESCOLHA_PADRAO, preencher, primeiroNome, saudacao, textoDe } from "../textos.js";
import { Frase, Marca } from "../ui/ui.jsx";

const ARTE = { mentoria: CalendarCheck, banco: FileQuestion };

/* Um dos dois cartões. Os textos chegam prontos (na réplica do editor, são
   os campos clicáveis); a foto é uma referência de arquivo. */
export function CartaoEscolha({ qual, linha1, linha2, texto, cor, foto, bloqueado, selo, to, onClick }) {
  const { url } = useArquivoUrl(foto);
  const Arte = ARTE[qual];
  const conteudo = (
    <>
      <span className="cartao-escolha-titulo">
        <span>{linha1}</span>
        <strong>{linha2}</strong>
      </span>
      <span className="cartao-escolha-texto">{texto}</span>
      {url ? <img className="cartao-escolha-foto" src={url} alt="" /> : (
        <span className={`cartao-escolha-arte cartao-escolha-arte--${qual}`} aria-hidden="true">
          <Arte />
          {qual === "banco" ? <span className="arte-alternativas">{["A", "B", "C", "D"].map((l) => <i key={l}>{l}</i>)}</span>
            : <span className="arte-metas"><i /><i /><i /></span>}
        </span>
      )}
      {bloqueado ? <span className="cartao-escolha-cadeado"><Lock aria-hidden="true" />{selo}</span>
        : <span className="cartao-escolha-ir">Entrar <ArrowRight aria-hidden="true" /></span>}
    </>
  );
  const props = { className: `cartao-escolha${bloqueado ? " cartao-escolha--bloqueado" : ""}`, style: { "--cor": cor } };
  if (to) return <Link {...props} to={to}>{conteudo}</Link>;
  return <div {...props} onClick={onClick}>{conteudo}</div>;
}

export default function Escolha() {
  const { usuario, hoje, ind, sair } = useApp();
  const config = useConfigTextos();
  const [tema, alternarTema] = useTema();
  const acesso = acessoDe(usuario, hoje);
  const vars = { nome: primeiroNome(usuario.nome || ""), saudacao: saudacao(), vestibular: ind?.nomeVestibular(usuario.vestibularId) || "" };
  const t = (k) => preencher(textoDe(config, k), vars);
  const aparencia = (k) => ({ ...ESCOLHA_PADRAO[k], ...Object.fromEntries(Object.entries(config?.escolha?.[k] || {}).filter(([, v]) => v)) });
  const cartao = (k) => ({ qual: k, linha1: t(`escolha.${k}.linha1`), linha2: t(`escolha.${k}.linha2`), texto: t(`escolha.${k}.texto`), selo: t("escolha.bloqueado"), ...aparencia(k) });
  const IconeTema = tema === "light" ? Moon : Sun;

  return (
    <div className="escolha">
      <header className="escolha-topo">
        <Marca />
        <div className="escolha-acoes">
          <button type="button" className="icone-btn" onClick={alternarTema} aria-label={tema === "light" ? "Usar tema escuro" : "Usar tema claro"}><IconeTema /></button>
          <button type="button" className="icone-btn" onClick={sair} aria-label="Sair" title="Sair"><LogOut /></button>
        </div>
      </header>

      <main className="escolha-main">
        <h1><Frase texto={t("escolha.titulo")} /></h1>
        <p className="escolha-sub">{t("escolha.texto")}</p>
        {!acesso.banco && (
          <p className="aviso escolha-aviso" role="status">
            <Target aria-hidden="true" />
            {acesso.expirado ? `Seu plano venceu em ${fmtDataLonga(acesso.ate)}.` : "Você ainda não tem um plano ativo."} Fale com o professor para contratar.
          </p>
        )}
        <div className="escolha-cartoes">
          <CartaoEscolha {...cartao("mentoria")} bloqueado={!acesso.mentoria} to={acesso.mentoria ? "/aluno/inicio" : "/conheca"} />
          <CartaoEscolha {...cartao("banco")} bloqueado={!acesso.banco} to={acesso.banco ? "/banco/inicio" : "/conheca"} />
        </div>
      </main>
    </div>
  );
}
