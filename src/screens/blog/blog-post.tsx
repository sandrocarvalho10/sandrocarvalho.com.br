import { ArrowLeft, Hash } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { BlogPost, BlogPostSummary } from "@/lib/cms/content";
import { AnimatedCard } from "../components/animated-card";
import { CategoryChip, formatDate, PostCard, PostMeta, ROW_CORNERS } from "./blog-cards";
import { RichText } from "./rich-text";

type T = Dictionary["blog"];

/** Card base do site */
const CARD = "relative w-full overflow-hidden isolate rounded-[2rem] bg-[#131311] border border-white/5";

export function BlogPostView({
  post,
  related,
  lang,
  t,
  defaultAuthor,
}: {
  post: BlogPost;
  related: BlogPostSummary[];
  lang: Locale;
  t: T;
  defaultAuthor: { name: string; role: string };
}) {
  const author = post.author ?? { ...defaultAuthor, avatar: undefined, bio: undefined };
  const updated = post.publishedAt && post.updatedAt.slice(0, 10) > post.publishedAt.slice(0, 10);

  return (
    <article className="mx-auto flex w-full max-w-7xl flex-col gap-4 md:gap-8">
      {/* Cabeçalho do post: mesmo card azul dos estudos de caso */}
      <AnimatedCard
        glowColor="56, 189, 248"
        aboveTheFold
        className="relative w-full overflow-hidden isolate rounded-[2rem] rounded-br-lg rounded-tr-[50px] border border-white/5 bg-linear-to-br from-[#051824]/90 to-[#041e36]/95 p-6 md:p-12"
      >
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className="absolute -top-24 -left-24 h-[350px] w-[350px] rounded-full bg-cyan-500/25 blur-[120px]" />
          <div className="absolute -bottom-20 -right-20 h-[300px] w-[300px] rounded-full bg-blue-600/25 blur-[120px]" />
        </div>

        <Link
          href={localePath(lang, "/blog")}
          className="inline-flex items-center gap-2 text-sm text-white/70 transition-colors hover:text-white"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {t.back}
        </Link>

        {post.categories.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {post.categories.map((c) => (
              <CategoryChip key={c.id} category={c} lang={lang} />
            ))}
          </div>
        )}

        <h1 className="mt-4 max-w-5xl text-4xl font-light leading-tight md:text-6xl">{post.title}</h1>
        {post.excerpt && (
          <p className="mt-6 max-w-3xl text-base font-extralight leading-8 md:text-lg md:leading-9">{post.excerpt}</p>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-3">
            <span className="aspect-square w-11 overflow-hidden rounded-full bg-amber-500">
              <Image
                src={author.avatar?.src ?? "/avatar.png"}
                alt=""
                width={44}
                height={44}
                className="h-full w-full object-cover"
              />
            </span>
            <span className="flex flex-col">
              <span className="text-sm text-white/60">{t.by}</span>
              <span className="font-medium text-white">{author.name}</span>
            </span>
          </span>
          <span aria-hidden className="hidden h-8 w-px bg-white/15 sm:block" />
          <PostMeta post={post} lang={lang} t={t} />
        </div>
      </AnimatedCard>

      {post.cover && (
        <div className={`${CARD} aspect-video rounded-tl-lg`}>
          <Image
            src={post.cover.src}
            alt={post.cover.alt}
            fill
            priority
            sizes="(min-width: 1280px) 1248px, 100vw"
            className="object-cover"
          />
        </div>
      )}

      <div className={`${CARD} rounded-tr-lg rounded-bl-[50px] px-6 py-10 md:px-12 md:py-16`}>
        <RichText content={post.content} lang={lang} codeLabel={t.code} className="mx-auto max-w-3xl" />

        {(post.tags.length > 0 || updated) && (
          <footer className="mx-auto mt-12 flex max-w-3xl flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
            {post.tags.length > 0 && (
              <ul aria-label={t.tags} className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <li
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-sm text-white/75"
                  >
                    <Hash aria-hidden className="size-3.5 text-amber-300/80" />
                    {tag}
                  </li>
                ))}
              </ul>
            )}
            {updated && (
              <p className="text-sm font-light text-white/55">
                <time dateTime={post.updatedAt}>{formatDate(post.updatedAt, lang)}</time>
              </p>
            )}
          </footer>
        )}
      </div>

      {author.bio && (
        <AnimatedCard
          glowColor="251, 146, 60"
          tiltStrength={1}
          className="relative w-full overflow-hidden isolate rounded-[2rem] rounded-tl-lg rounded-br-[50px] border border-white/5 bg-linear-to-br from-orange-600/70 to-amber-400/70 p-6 md:p-10"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <span className="aspect-square w-16 shrink-0 overflow-hidden rounded-full bg-amber-500 ring-2 ring-white/30">
              <Image src={author.avatar?.src ?? "/avatar.png"} alt="" width={64} height={64} className="h-full w-full object-cover" />
            </span>
            <div>
              <p className="text-xl font-medium text-white">{author.name}</p>
              {author.role && <p className="text-sm text-white/85">{author.role}</p>}
              <p className="mt-2 font-light leading-7 text-white">{author.bio}</p>
            </div>
          </div>
        </AnimatedCard>
      )}

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="flex flex-col gap-4 md:gap-8">
          <h2 id="related-title" className="px-2 text-2xl font-light text-white md:text-3xl">
            {t.related}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
            {related.map((p, i) => (
              <PostCard key={p.id} post={p} lang={lang} t={t} corners={ROW_CORNERS[i % ROW_CORNERS.length]} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
