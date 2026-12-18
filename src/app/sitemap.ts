import type { MetadataRoute } from "next"
import { htmlLang, localePath, locales } from "@/i18n/config"
import { getDictionary } from "@/i18n/dictionaries"
import { getAllPostSlugs, getCaseStudies, getCategories, getSiteSettings } from "@/lib/cms/content"

const SITE_URL = "https://sandrocarvalho.com.br"

export const revalidate = 3600

/** Uma entrada por página (URL em português) com as versões en/es em `alternates` */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pt = getDictionary("pt")
  const [caseStudies, settings, posts, categories] = await Promise.all([
    getCaseStudies(),
    getSiteSettings("pt", pt),
    getAllPostSlugs(),
    getCategories("pt"),
  ])

  const entry = (path: string, lastModified?: string, priority = 0.7): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${localePath("pt", path)}`,
    lastModified: lastModified ? new Date(lastModified) : undefined,
    priority,
    alternates: {
      languages: Object.fromEntries(locales.map((l) => [htmlLang[l], `${SITE_URL}${localePath(l, path)}`])),
    },
  })

  return [
    entry("/", undefined, 1),
    entry("/curriculo", undefined, 0.8),
    ...caseStudies.map((c) => entry(`/projetos/${c.slug}`)),
    ...(settings.blog.enabled
      ? [
          entry("/blog", posts[0]?.updatedAt, 0.8),
          ...categories.map((c) => entry(`/blog/categoria/${c.slug}`, undefined, 0.5)),
          ...posts.map((p) => entry(`/blog/${p.slug}`, p.updatedAt, 0.7)),
        ]
      : []),
  ]
}
