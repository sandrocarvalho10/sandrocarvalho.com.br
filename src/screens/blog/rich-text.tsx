import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { localePath, type Locale } from "@/i18n/config";
import { mediaUrl } from "@/lib/cms/client";
import type { CmsMedia, LexicalContent, LexicalNode } from "@/lib/cms/types";

/**
 * Converte o conteúdo do editor Lexical (Payload) em HTML com o visual do
 * site. Estilos em `.rich-text` (src/styles/global.css).
 *
 * Suporta: parágrafos, títulos (h2–h4, com âncora), negrito/itálico/etc.,
 * listas (inclusive aninhadas e de tarefas), citações, links (externos e
 * para outros posts), imagens/PDFs enviados, linha horizontal e bloco de código.
 */

// Bits do campo `format` dos nós de texto do Lexical
const BOLD = 1;
const ITALIC = 2;
const STRIKE = 4;
const UNDERLINE = 8;
const CODE = 16;
const SUB = 32;
const SUP = 64;
const HIGHLIGHT = 128;

/** "Meu título!" → "meu-titulo" (âncora dos títulos) */
export function slugifyHeading(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const plainText = (node: LexicalNode): string =>
  node.text ?? (node.children ?? []).map(plainText).join("");

function renderText(node: LexicalNode, key: number): ReactNode {
  const format = typeof node.format === "number" ? node.format : 0;
  let out: ReactNode = node.text ?? "";
  if (format & CODE) out = <code>{out}</code>;
  if (format & BOLD) out = <strong>{out}</strong>;
  if (format & ITALIC) out = <em>{out}</em>;
  if (format & STRIKE) out = <s>{out}</s>;
  if (format & UNDERLINE) out = <u>{out}</u>;
  if (format & SUB) out = <sub>{out}</sub>;
  if (format & SUP) out = <sup>{out}</sup>;
  if (format & HIGHLIGHT) out = <mark>{out}</mark>;
  return <Fragment key={key}>{out}</Fragment>;
}

const align = (node: LexicalNode) =>
  typeof node.format === "string" && ["center", "right", "justify"].includes(node.format)
    ? ({ textAlign: node.format } as React.CSSProperties)
    : undefined;

function linkHref(node: LexicalNode, lang: Locale): { href: string; external: boolean } | null {
  const f = node.fields ?? {};
  if (f.linkType === "internal") {
    const value = f.doc?.value;
    const slug = typeof value === "object" && value ? value.slug : undefined;
    if (!slug) return null;
    const base = f.doc?.relationTo === "case-studies" ? "/projetos" : "/blog";
    return { href: localePath(lang, `${base}/${slug}`), external: false };
  }
  const url = f.url ?? node.url;
  if (!url) return null;
  return { href: url, external: /^https?:\/\//.test(url) };
}

function Upload({ value }: { value: CmsMedia }) {
  const src = mediaUrl(value.url);
  if (!src) return null;
  const alt = typeof value.alt === "string" ? value.alt : "";
  if (value.mimeType?.startsWith("image/")) {
    return (
      <figure>
        <Image
          src={src}
          alt={alt}
          width={value.width ?? 1200}
          height={value.height ?? 675}
          sizes="(min-width: 768px) 720px, 100vw"
          className="h-auto w-full rounded-2xl border border-white/10"
        />
        {alt && <figcaption>{alt}</figcaption>}
      </figure>
    );
  }
  return (
    <p>
      <a href={src} target="_blank" rel="noopener noreferrer">
        {value.filename ?? alt ?? src}
      </a>
    </p>
  );
}

function CodeBlock({ code, language, label }: { code: string; language?: string; label: string }) {
  return (
    <figure className="rich-text-code">
      <figcaption>{language && language !== "plaintext" ? language : label}</figcaption>
      <pre>
        <code data-language={language}>{code}</code>
      </pre>
    </figure>
  );
}

function renderNodes(nodes: LexicalNode[] | undefined, ctx: Ctx): ReactNode {
  return (nodes ?? []).map((node, i) => renderNode(node, i, ctx));
}

interface Ctx {
  lang: Locale;
  codeLabel: string;
}

function renderNode(node: LexicalNode, key: number, ctx: Ctx): ReactNode {
  switch (node.type) {
    case "text":
      return renderText(node, key);
    case "linebreak":
      return <br key={key} />;
    case "tab":
      return <Fragment key={key}>{"\t"}</Fragment>;
    case "paragraph":
      // Parágrafo vazio = espaço que o autor deixou no editor
      if (!node.children?.length) return null;
      return (
        <p key={key} style={align(node)}>
          {renderNodes(node.children, ctx)}
        </p>
      );
    case "heading": {
      const Tag = (["h2", "h3", "h4"].includes(node.tag ?? "") ? node.tag : "h2") as "h2" | "h3" | "h4";
      return (
        <Tag key={key} id={slugifyHeading(plainText(node))} style={align(node)}>
          {renderNodes(node.children, ctx)}
        </Tag>
      );
    }
    case "quote":
      return <blockquote key={key}>{renderNodes(node.children, ctx)}</blockquote>;
    case "list": {
      if (node.listType === "number") {
        return (
          <ol key={key} start={node.start && node.start !== 1 ? node.start : undefined}>
            {renderNodes(node.children, ctx)}
          </ol>
        );
      }
      return (
        <ul key={key} className={node.listType === "check" ? "rich-text-checklist" : undefined}>
          {renderNodes(node.children, ctx)}
        </ul>
      );
    }
    case "listitem": {
      // Item que só contém outra lista (lista aninhada): sem marcador próprio
      const nestedOnly = node.children?.length === 1 && node.children[0].type === "list";
      if (node.checked !== undefined) {
        return (
          <li key={key} data-checked={node.checked}>
            <input type="checkbox" checked={node.checked} readOnly aria-hidden tabIndex={-1} />
            <span>{renderNodes(node.children, ctx)}</span>
          </li>
        );
      }
      return (
        <li key={key} className={nestedOnly ? "list-none" : undefined}>
          {renderNodes(node.children, ctx)}
        </li>
      );
    }
    case "link":
    case "autolink": {
      const link = linkHref(node, ctx.lang);
      if (!link) return <Fragment key={key}>{renderNodes(node.children, ctx)}</Fragment>;
      if (link.external || node.fields?.newTab) {
        return (
          <a key={key} href={link.href} target="_blank" rel="noopener noreferrer">
            {renderNodes(node.children, ctx)}
          </a>
        );
      }
      return (
        <Link key={key} href={link.href}>
          {renderNodes(node.children, ctx)}
        </Link>
      );
    }
    case "upload":
      return typeof node.value === "object" && node.value ? <Upload key={key} value={node.value} /> : null;
    case "horizontalrule":
      return <hr key={key} />;
    case "block":
      if (node.fields?.blockType === "Code" && typeof node.fields.code === "string") {
        return <CodeBlock key={key} code={node.fields.code} language={node.fields.language} label={ctx.codeLabel} />;
      }
      return null;
    default:
      // Nó desconhecido: mostra pelo menos o texto dos filhos
      return node.children ? <Fragment key={key}>{renderNodes(node.children, ctx)}</Fragment> : null;
  }
}

export function RichText({
  content,
  lang,
  codeLabel,
  className,
}: {
  content?: LexicalContent | null;
  lang: Locale;
  codeLabel: string;
  className?: string;
}) {
  if (!content?.root) return null;
  return <div className={`rich-text ${className ?? ""}`}>{renderNodes(content.root.children, { lang, codeLabel })}</div>;
}
