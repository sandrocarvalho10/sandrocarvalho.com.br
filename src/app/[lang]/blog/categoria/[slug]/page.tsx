import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { htmlLang, isLocale, localePath, locales } from "@/i18n/config"
import { getDictionary } from "@/i18n/dictionaries"
import { getCategories, getPosts, getSiteSettings } from "@/lib/cms/content"
import { BlogList } from "@/screens/blog/blog-list"
import { Footer } from "@/screens/components/footer"
import { SiteHeader } from "@/screens/landingPage/site-header"

type Props = {
  params: Promise<{ lang: string; slug: string }>
  searchParams: Promise<{ pagina?: string }>
}

export const revalidate = 3600

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  if (!isLocale(lang)) return {}
  const t = getDictionary(lang)
  const category = (await getCategories(lang)).find((c) => c.slug === slug)
  if (!category) return {}
  const path = `/blog/categoria/${slug}`
  const title = `${category.name} — ${t.blog.metaTitle}`
  return {
    title,
    description: category.description,
    alternates: {
      canonical: localePath(lang, path),
      languages: Object.fromEntries(locales.map((l) => [htmlLang[l], localePath(l, path)])),
    },
    openGraph: { title, description: category.description, url: localePath(lang, path) },
  }
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { lang, slug } = await params
  if (!isLocale(lang)) notFound()
  const t = getDictionary(lang)
  const page = Math.max(1, Number((await searchParams).pagina) || 1)
  const [settings, categories] = await Promise.all([getSiteSettings(lang, t), getCategories(lang)])
  const category = categories.find((c) => c.slug === slug)
  if (!category) notFound()
  const result = await getPosts({ lang, page, perPage: settings.blog.postsPerPage, categoryId: category.id })
  if (page > 1 && page > result.totalPages) notFound()

  const path = `/blog/categoria/${slug}` as const
  return (
    <main className="flex flex-col w-full px-4 min-h-screen gap-8 pb-8">
      <SiteHeader lang={lang} path={path} t={t} />
      <BlogList
        lang={lang}
        t={t.blog}
        title={category.name}
        description={category.description ?? ""}
        categories={categories}
        activeCategory={category}
        result={result}
        basePath={localePath(lang, path)}
      />
      <Footer t={t.footer} />
    </main>
  )
}
