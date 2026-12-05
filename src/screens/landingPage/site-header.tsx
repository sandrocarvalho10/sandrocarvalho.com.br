import type { Locale, SitePath } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { getProfile, getSiteSettings } from "@/lib/cms/content";
import { Header } from "./header";

/** Header com os dados do CMS (PDF do currículo, blog ligado ou não) */
export async function SiteHeader({ lang, path, t }: { lang: Locale; path: SitePath; t: Dictionary }) {
  const [profile, settings] = await Promise.all([getProfile(lang, t), getSiteSettings(lang, t)]);
  return <Header lang={lang} path={path} t={t.nav} resumePdf={profile.resumePdf} showBlog={settings.blog.enabled} />;
}
