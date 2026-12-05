import { notFound } from "next/navigation"
import { isLocale } from "@/i18n/config"
import { getDictionary } from "@/i18n/dictionaries"
import { getCaseStudies, getProfile, getProjects, getSkills } from "@/lib/cms/content"
import { Footer } from "@/screens/components/footer"
import { About } from "@/screens/landingPage/about"
import { Projects } from "@/screens/landingPage/projects"
import { SiteHeader } from "@/screens/landingPage/site-header"
import { Skills } from "@/screens/landingPage/skills"

// ISR: sem aviso do CMS, a página se atualiza no máximo a cada 1 h
export const revalidate = 3600

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const t = getDictionary(lang)
  const [profile, projects, caseStudies, skills] = await Promise.all([
    getProfile(lang, t),
    getProjects(),
    getCaseStudies(),
    getSkills(),
  ])

  return (
    <main className="flex flex-col w-full px-4 min-h-screen gap-8 pb-8">
      <SiteHeader lang={lang} path="/" t={t} />
      <About t={t} profile={profile} featuredTech={skills.featured} />
      <Projects lang={lang} t={t} projects={projects} caseStudies={caseStudies} currentWork={profile.currentWork} />
      <Skills t={t} skills={skills} profile={profile} />
      <Footer t={t.footer} />
    </main>
  )
}
