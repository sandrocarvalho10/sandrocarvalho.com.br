import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { htmlLang, isLocale, localePath, locales } from "@/i18n/config"
import { getDictionary } from "@/i18n/dictionaries"
import { getAllPostSlugs, getPost, getProfile, getRelatedPosts } from "@/lib/cms/content"
import { BlogPostView } from "@/screens/blog/blog-post"
import { Footer } from "@/screens/components/footer"
import { SiteHeader } from "@/screens/landingPage/site-header"

type Props = { params: Promise<{ lang: string; slug: string }> }

const SITE_URL = "https://sandrocarvalho.com.br"

export const revalidate = 3600
// Post novo no CMS: gerado na primeira visita, sem novo deploy
export const dynamicParams = true

export async function generateStaticParams() {
  return (await getAllPostSlugs()).map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  if (!isLocale(lang)) return {}
  const post = await getPost(slug, lang)
  if (!post) return {}
  const path = `/blog/${post.slug}`
  const title = post.seo.title || `${post.title} — Sandro Carvalho`
  const description = post.seo.description || post.excerpt
  const image = post.seo.image ?? post.cover
  const images = image ? [{ url: image.src, width: image.width, height: image.height, alt: image.alt }] : undefined
  return {
    title,
    description,
    alternates: {
      canonical: localePath(lang, path),
      languages: Object.fromEntries(locales.map((l) => [htmlLang[l], localePath(l, path)])),
    },
    openGraph: {
      title,
      description,
      url: localePath(lang, path),
      type: "article",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      tags: post.tags,
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { lang, slug } = await params
  if (!isLocale(lang)) notFound()
  const post = await getPost(slug, lang)
  if (!post) notFound()
  const t = getDictionary(lang)
  const [related, profile] = await Promise.all([getRelatedPosts(post, lang), getProfile(lang, t)])
  const author = post.author?.name ?? "Sandro Carvalho"

  // Dados estruturados para o Google (artigo)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    image: post.cover?.src,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    inLanguage: htmlLang[lang],
    mainEntityOfPage: `${SITE_URL}${localePath(lang, `/blog/${post.slug}`)}`,
    author: { "@type": "Person", name: author, url: SITE_URL },
    keywords: post.tags.join(", ") || undefined,
  }

  return (
    <main className="flex flex-col w-full px-4 min-h-screen gap-8 pb-8">
      <script
        type="application/ld+json"
        // JSON.stringify não escapa "<": evita fechar a tag <script> com conteúdo do CMS
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <SiteHeader lang={lang} path={`/blog/${post.slug}`} t={t} />
      <BlogPostView
        post={post}
        related={related}
        lang={lang}
        t={t.blog}
        defaultAuthor={{ name: "Sandro Carvalho", role: profile.hero.role }}
      />
      <Footer t={t.footer} />
    </main>
  )
}
