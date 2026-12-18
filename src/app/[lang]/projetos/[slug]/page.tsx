import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { htmlLang, isLocale, localePath, locales } from "@/i18n/config"
import { getDictionary } from "@/i18n/dictionaries"
import { getCaseStudies, getCaseStudy } from "@/lib/cms/content"
import { CaseStudyView } from "@/screens/case-study/case-study"
import { Footer } from "@/screens/components/footer"
import { SiteHeader } from "@/screens/landingPage/site-header"

type Props = { params: Promise<{ lang: string; slug: string }> }

export const revalidate = 3600
// Estudo de caso novo no CMS: gerado na primeira visita, sem novo deploy
export const dynamicParams = true

export async function generateStaticParams() {
  return (await getCaseStudies()).map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  if (!isLocale(lang)) return {}
  const study = await getCaseStudy(slug)
  if (!study) return {}
  const t = getDictionary(lang)
  const path = `/projetos/${study.slug}`
  const title = study.seo?.title?.[lang] || `${t.caseStudy.kicker}: ${study.name} — Sandro Carvalho`
  const description = study.seo?.description?.[lang] || study.summary[lang]
  const images = study.seo?.image ? [study.seo.image] : undefined
  return {
    title,
    description,
    alternates: {
      canonical: localePath(lang, path),
      languages: Object.fromEntries(locales.map((l) => [htmlLang[l], localePath(l, path)])),
    },
    openGraph: { title, description, url: localePath(lang, path), type: "article", images },
    twitter: { title, description, images },
  }
}

export default async function CaseStudyPage({ params }: Props) {
  const { lang, slug } = await params
  if (!isLocale(lang)) notFound()
  const study = await getCaseStudy(slug)
  if (!study) notFound()
  const t = getDictionary(lang)

  return (
    <main className="flex flex-col w-full px-4 min-h-screen gap-8 pb-8">
      <SiteHeader lang={lang} path={`/projetos/${study.slug}`} t={t} />
      <CaseStudyView study={study} lang={lang} t={t.caseStudy} />
      <Footer t={t.footer} />
    </main>
  )
}
