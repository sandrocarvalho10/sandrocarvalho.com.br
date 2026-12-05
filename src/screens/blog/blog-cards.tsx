import { BookOpen, ChevronLeft, ChevronRight, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { htmlLang, localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { BlogCategory, BlogPostSummary } from "@/lib/cms/content";
import { cn } from "@/styles/lib/utils";
import { AnimatedCard } from "../components/animated-card";
import { CornerArrow, cornerBtn, projectButtonClass } from "../components/card-project";

type T = Dictionary["blog"];

/** Mesmo padrão dos cards de projeto: base 2rem e um canto pequeno virado para o vizinho */
export const ROW_CORNERS = ["rounded-[2rem] rounded-tr-lg", "rounded-[2rem] rounded-bl-lg", "rounded-[2rem] rounded-tl-lg"];

export function formatDate(iso: string | undefined, lang: Locale) {
  if (!iso) return "";
  return new Intl.DateTimeFormat(htmlLang[lang], { day: "2-digit", month: "short", year: "numeric" }).format(new Date(iso));
}

export const postHref = (lang: Locale, slug: string) => localePath(lang, `/blog/${slug}`);
export const categoryHref = (lang: Locale, slug: string) => localePath(lang, `/blog/categoria/${slug}`);

/** Selo de categoria (mesmo estilo do selo "Estudo de caso") */
export function CategoryChip({ category, lang, asLink = true }: { category: BlogCategory; lang: Locale; asLink?: boolean }) {
  const cls =
    "relative z-20 inline-flex items-center gap-1.5 rounded-full bg-sky-400/15 px-2.5 py-1 text-xs font-medium text-sky-200 transition-colors";
  return asLink ? (
    <Link href={categoryHref(lang, category.slug)} className={cn(cls, "hover:bg-sky-400/25 hover:text-white")}>
      {category.name}
    </Link>
  ) : (
    <span className={cls}>{category.name}</span>
  );
}

/** Data · tempo de leitura */
export function PostMeta({ post, lang, t, className }: { post: BlogPostSummary; lang: Locale; t: T; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-light text-white/60", className)}>
      {post.publishedAt && <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, lang)}</time>}
      {post.readingTime ? (
        <span className="inline-flex items-center gap-1.5">
          <Clock aria-hidden className="size-3.5" />
          {post.readingTime} {t.minRead}
        </span>
      ) : null}
    </p>
  );
}

/** Capa: imagem do post ou arte azul com ícone (mesma dos projetos sem print) */
function Cover({ post, sizes, className }: { post: BlogPostSummary; sizes: string; className?: string }) {
  return (
    <div className={cn("relative aspect-video w-full shrink-0 overflow-hidden", className)}>
      {post.cover ? (
        <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover/card:scale-105">
          <Image src={post.cover.src} alt={post.cover.alt} fill sizes={sizes} className="object-cover" />
        </div>
      ) : (
        <div aria-hidden className="absolute inset-0 bg-linear-to-br from-[#051824] to-[#041e36]">
          <div className="absolute -top-16 -left-16 size-56 rounded-full bg-cyan-500/25 blur-[80px]" />
          <div className="absolute -bottom-16 -right-10 size-56 rounded-full bg-blue-600/30 blur-[80px]" />
          <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:32px_32px]" />
          <div className="absolute inset-0 grid place-items-center">
            <span className="grid size-20 place-items-center rounded-3xl border border-white/15 bg-white/[0.06] text-sky-200 backdrop-blur-sm transition-transform duration-700 group-hover/card:scale-110">
              <BookOpen className="size-9" />
            </span>
          </div>
        </div>
      )}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#131311] to-transparent" />
    </div>
  );
}

/** Card de post da listagem. O título é o link e cobre o card inteiro. */
export function PostCard({
  post,
  lang,
  t,
  corners = ROW_CORNERS[0],
  headingLevel = "h3",
}: {
  post: BlogPostSummary;
  lang: Locale;
  t: T;
  corners?: string;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <AnimatedCard
      glowColor="56, 189, 248"
      className={cn("relative flex h-full w-full flex-col overflow-hidden border border-white/5 bg-[#131311]", corners)}
    >
      <span aria-hidden className={cn(cornerBtn, "absolute right-4 top-4 z-30 pointer-events-none")}>
        <CornerArrow />
      </span>

      <Cover post={post} sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw" />

      <div className="relative z-10 flex flex-1 flex-col gap-4 p-6 md:p-8">
        {post.categories.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.categories.map((c) => (
              <CategoryChip key={c.id} category={c} lang={lang} />
            ))}
          </div>
        )}
        <Heading className="text-2xl font-medium leading-snug text-white">
          <Link href={postHref(lang, post.slug)} className="outline-none after:absolute after:inset-0 after:z-10 focus-visible:underline">
            {post.title}
          </Link>
        </Heading>
        {post.excerpt && <p className="line-clamp-3 font-light leading-7 text-white/80">{post.excerpt}</p>}
        <PostMeta post={post} lang={lang} t={t} className="mt-auto pt-2" />
      </div>
    </AnimatedCard>
  );
}

/** Post em destaque: card largo, imagem à esquerda e texto à direita */
export function FeaturedPostCard({ post, lang, t }: { post: BlogPostSummary; lang: Locale; t: T }) {
  return (
    <AnimatedCard
      glowColor="245, 179, 76"
      className="relative grid w-full overflow-hidden rounded-[2rem] rounded-bl-lg rounded-tr-[50px] border border-white/5 bg-[#131311] md:grid-cols-[6fr_5fr]"
    >
      <Cover post={post} sizes="(min-width: 1280px) 700px, (min-width: 768px) 55vw, 100vw" className="md:aspect-auto md:h-full md:min-h-[360px]" />

      <div className="relative z-10 flex flex-col justify-center gap-5 p-6 md:p-12">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-full bg-amber-400 px-2.5 py-1 text-xs font-semibold text-amber-950">
            {t.featured}
          </span>
          {post.categories.map((c) => (
            <CategoryChip key={c.id} category={c} lang={lang} />
          ))}
        </div>
        <h2 className="text-3xl font-light leading-tight text-white md:text-4xl">
          <Link href={postHref(lang, post.slug)} className="outline-none after:absolute after:inset-0 after:z-10 focus-visible:underline">
            {post.title}
          </Link>
        </h2>
        {post.excerpt && <p className="line-clamp-4 font-light leading-8 text-white/80 md:text-lg">{post.excerpt}</p>}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <PostMeta post={post} lang={lang} t={t} />
          <span aria-hidden className={projectButtonClass.primary}>
            {t.readPost}
          </span>
        </div>
      </div>
    </AnimatedCard>
  );
}

/** Navegação entre páginas da listagem (?pagina=N) */
export function Pagination({ page, totalPages, basePath, t }: { page: number; totalPages: number; basePath: string; t: T }) {
  if (totalPages <= 1) return null;
  const href = (n: number) => (n <= 1 ? basePath : `${basePath}?pagina=${n}`);
  const disabled = "pointer-events-none opacity-40";
  return (
    <nav aria-label={`${t.page} ${page} ${t.of} ${totalPages}`} className="flex flex-wrap items-center justify-center gap-4">
      <Link
        href={href(page - 1)}
        aria-disabled={page <= 1}
        tabIndex={page <= 1 ? -1 : undefined}
        className={cn(projectButtonClass.secondary, page <= 1 && disabled)}
      >
        <ChevronLeft aria-hidden className="size-4" />
        {t.newer}
      </Link>
      <span className="text-sm text-white/60 tabular-nums">
        {t.page} {page} {t.of} {totalPages}
      </span>
      <Link
        href={href(page + 1)}
        aria-disabled={page >= totalPages}
        tabIndex={page >= totalPages ? -1 : undefined}
        className={cn(projectButtonClass.secondary, page >= totalPages && disabled)}
      >
        {t.older}
        <ChevronRight aria-hidden className="size-4" />
      </Link>
    </nav>
  );
}
