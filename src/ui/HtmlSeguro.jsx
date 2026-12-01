/* Conteúdo rico do banco de questões (enunciado, alternativas e resolução):
   só as marcações que uma questão precisa (texto formatado, sobrescrito e
   subscrito, listas, tabelas e imagens). Scripts, estilos e eventos saem. */

import DOMPurify from "dompurify";

const TAGS = ["p", "br", "strong", "b", "em", "i", "u", "s", "sub", "sup", "ul", "ol", "li", "span", "blockquote", "img", "figure", "figcaption",
  "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption", "colgroup", "col", "hr"];
const ATRIBUTOS = ["src", "alt", "width", "height", "colspan", "rowspan", "scope", "class"];

export const limparHtmlRico = (html) => DOMPurify.sanitize(String(html ?? ""), { ALLOWED_TAGS: TAGS, ALLOWED_ATTR: ATRIBUTOS });

export function HtmlSeguro({ html, className = "", as: Tag = "div" }) {
  return <Tag className={`html-rico ${className}`} dangerouslySetInnerHTML={{ __html: limparHtmlRico(html) }} />;
}
