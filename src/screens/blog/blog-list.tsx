import { Newspaper } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { localePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { BlogCategory, PostPage } from "@/lib/cms/content";
import { cn } from "@/styles/lib/utils";
import { AnimatedCard } from "../components/animated-card";
import { categoryHref, FeaturedPostCard, Pagination, PostCard, ROW_CORNERS } from "./blog-cards";

type T = Dictionary["blog"];

interface BlogListProps {
  lang: Locale;
  t: T;
  title: string;
  description: string;
  categories: BlogCategory[];
  /** Categoria aberta (/blog/categoria/<slug>) */
  activeCategory?: BlogCategory;
  result: PostPage;
  basePath: string;
}

/** Listagem do blog: hero com filtros de categoria, destaque, grade e paginação */
export function BlogList({ lang, t, title, description, categories, activeCategory, result, basePath }: BlogListProps) {
  const { posts, page, totalPages } = result;
  // Destaque só na primeira página da listagem geral
  const showFeatured = page === 1 && !activeCategory && posts.length > 1;
  const featured = showFeatured ? (posts.find((p) => p.featured) ?? posts[0]) : undefined;
  const grid = featured ? posts.filter((p) => p !== featured) : posts;

  const chip =
    "inline-flex items-center rounded-full border px-3.5 py-1.5 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-amber-300";
  const chipIdle = "border-white/15 bg-white/[0.04] text-white/75 hover:border-white/40 hover:text-white";
  const chipActive = "border-amber-400/60 bg-amber-400/15 text-white";

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 md:gap-8">
      {/* Hero: mesmo fundo girando do card principal da home */}
      <AnimatedCard
        glowColor="245, 179, 76"
        aboveTheFold
        className="relative w-full overflow-hidden isolate rounded-[2rem] rounded-br-lg rounded-tr-[50px] border border-white/5 bg-[#131311] p-6 md:p-12"
      >
        <div className="absolute left-1/2 top-1/2 -z-10 size-[1600px] -translate-x-1/2 -translate-y-1/2 pointer-events-none will-change-transform">
          <div className="w-full h-full animate-rotate-bg">
            <Image src="/card-background.png" alt="" width={1010} height={1010} sizes="1010px" className="w-full h-full object-cover opacity-60" priority />
          </div>
        </div>

        <p className="text-sm uppercase tracking-[0.2em] text-amber-200">{activeCategory ? t.category : "Blog"}</p>
        <h1 className="mt-2 text-4xl font-light md:text-6xl">{title}</h1>
        {description && (
          <p className="mt-6 max-w-3xl text-base font-extralight leading-8 md:text-lg md:leading-9">{description}</p>
        )}

        {categories.length > 0 && (
          <nav aria-label={t.categories} className="mt-8 flex flex-wrap gap-2">
            <Link
              href={localePath(lang, "/blog")}
              aria-current={!activeCategory ? "page" : undefined}
              className={cn(chip, !activeCategory ? chipActive : chipIdle)}
            >
              {t.all}
            </Link>
            {categories.map((c) => {
              const active = c.id === activeCategory?.id;
              return (
                <Link
                  key={c.id}
                  href={categoryHref(lang, c.slug)}
                  aria-current={active ? "page" : undefined}
                  className={cn(chip, active ? chipActive : chipIdle)}
                >
                  {c.name}
                </Link>
              );
            })}
          </nav>
        )}
      </AnimatedCard>

      {posts.length === 0 ? (
        <AnimatedCard
          glowColor="56, 189, 248"
          className="relative flex w-full flex-col items-center gap-4 overflow-hidden rounded-[2rem] rounded-tl-lg border border-white/5 bg-linear-to-br from-[#051824]/90 to-[#041e36]/95 p-10 text-center md:p-16"
        >
          <span className="grid size-16 place-items-center rounded-3xl border border-white/15 bg-white/[0.06] text-sky-200">
            <Newspaper aria-hidden className="size-7" />
          </span>
          <p className="text-2xl font-light text-white">{t.empty}</p>
          <p className="font-light text-white/70">{t.emptyHint}</p>
        </AnimatedCard>
      ) : (
        <>
          {featured && <FeaturedPostCard post={featured} lang={lang} t={t} />}

          {grid.length > 0 && (
            <section aria-label={title} className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
              {grid.map((post, i) => (
                <PostCard
                  key={post.id}
                  post={post}
                  lang={lang}
                  t={t}
                  corners={ROW_CORNERS[i % ROW_CORNERS.length]}
                  headingLevel="h2"
                />
              ))}
            </section>
          )}

          <Pagination page={page} totalPages={totalPages} basePath={basePath} t={t} />
        </>
      )}
    </div>
  );
}
