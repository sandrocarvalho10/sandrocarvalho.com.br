import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { htmlLang, isLocale, localePath, locales } from "@/i18n/config"
import { getDictionary } from "@/i18n/dictionaries"
import { getCategories, getPosts, getSiteSettings } from "@/lib/cms/content"
import { BlogList } from "@/screens/blog/blog-list"
import { Footer } from "@/screens/components/footer"
import { SiteHeader } from "@/screens/landingPage/site-header"

type Props = {
  params: Promise<{ lang: string }>
  searchParams: Promise<{ pagina?: string }>
}

export const revalidate = 3600

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLocale(lang)) return {}
  const t = getDictionary(lang)
  const settings = await getSiteSettings(lang, t)
  const page = Number((await searchParams).pagina) || 1
  const title = page > 1 ? `${t.blog.metaTitle} · ${t.blog.page} ${page}` : t.blog.metaTitle
  return {
    title,
    description: settings.blog.description,
    alternates: {
      canonical: localePath(lang, "/blog"),
      languages: Object.fromEntries(locales.map((l) => [htmlLang[l], localePath(l, "/blog")])),
    },
    openGraph: { title, description: settings.blog.description, url: localePath(lang, "/blog") },
  }
}

export default async function BlogPage({ params, searchParams }: Props) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const t = getDictionary(lang)
  const page = Math.max(1, Number((await searchParams).pagina) || 1)
  const settings = await getSiteSettings(lang, t)
  const [categories, result] = await Promise.all([
    getCategories(lang),
    getPosts({ lang, page, perPage: settings.blog.postsPerPage }),
  ])
  if (page > 1 && page > result.totalPages) notFound()

  return (
    <main className="flex flex-col w-full px-4 min-h-screen gap-8 pb-8">
      <SiteHeader lang={lang} path="/blog" t={t} />
      <BlogList
        lang={lang}
        t={t.blog}
        title={settings.blog.title}
        description={settings.blog.description}
        categories={categories}
        result={result}
        basePath={localePath(lang, "/blog")}
      />
      <Footer t={t.footer} />
    </main>
  )
}
