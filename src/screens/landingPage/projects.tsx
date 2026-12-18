import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { CaseStudy } from "@/data/case-studies";
import type { Project } from "@/data/projects";
import type { ProfileContent } from "@/lib/cms/content";
import { CardCurrentWork } from "../components/card-current-work";
import { CardCaseStudy, CardProject } from "../components/card-project";

// Mesmo padrão dos cards antigos: base 2rem e um canto pequeno virado para o vizinho
const ROW_CORNERS = ["rounded-[2rem] rounded-tr-lg", "rounded-[2rem] rounded-bl-lg", "rounded-[2rem] rounded-tl-lg"];

interface ProjectsProps {
  lang: Locale;
  t: Dictionary;
  projects: Project[];
  caseStudies: CaseStudy[];
  currentWork: ProfileContent["currentWork"];
}

export function Projects({ lang, t, projects, caseStudies, currentWork }: ProjectsProps) {
  // Projeto em destaque fica ao lado do card "Atualmente estou trabalhando na…"
  const featured = projects.find((p) => p.featured) ?? projects[0];
  const others = projects.filter((p) => p !== featured);
  // Estudo de caso do destaque (ou o primeiro publicado) vira o card largo
  const study = caseStudies.find((c) => c.slug === featured?.caseStudy) ?? caseStudies[0];

  return (
    // Âncora do item "Projetos" do menu e do botão "Ver projetos"
    <section id="projetos" aria-labelledby="projetos-title" className="mx-auto flex w-full max-w-7xl flex-col gap-4 scroll-mt-8 md:gap-8">
      <h2 id="projetos-title" className="sr-only">{t.projects.title}</h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[4fr_5fr] md:gap-8">
        <CardCurrentWork t={currentWork} />
        {featured && (
          <CardProject
            project={featured}
            lang={lang}
            t={t.projects}
            corners="rounded-lg rounded-tl-[50px] rounded-tr-[50px] rounded-br-[50px]"
          />
        )}
      </div>

      {study && <CardCaseStudy study={study} lang={lang} t={t.projects} />}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
        {others.map((p, i) => (
          <CardProject key={p.id} project={p} lang={lang} t={t.projects} corners={ROW_CORNERS[i % ROW_CORNERS.length]} />
        ))}
      </div>
    </section>
  );
}
