import type { Dictionary } from "@/i18n/dictionaries";
import type { ProfileContent, SkillsContent } from "@/lib/cms/content";
import { CardAnimatedContactMe } from "../components/card-animated-contact-me";
import { CardLearning, CardSkills } from "../components/card-skills";

export function Skills({ t, skills, profile }: { t: Dictionary; skills: SkillsContent; profile: ProfileContent }) {
  return (
    <section className="w-full grid place-items-center h-full pb-6">
      <div className="w-full mx-auto max-w-7xl grid grid-cols-1 gap-4 md:grid-cols-[3fr_1fr] md:gap-8">
        <div className="flex flex-col gap-4 md:gap-8">
          <CardSkills t={t.skills} featured={skills.featured} groups={skills.groups} />
          <CardLearning t={t.skills} learning={profile.learning} />
        </div>
        <CardAnimatedContactMe t={t.contact} contact={profile.contact} />
      </div>
    </section>
  );
}
