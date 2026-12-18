/**
 * Conteúdo do site. Cada função busca no Payload e converte para os tipos
 * que os componentes já usam (Project, CaseStudy, ...). Se a API não estiver
 * configurada ou falhar, devolve o conteúdo estático de `src/data` e
 * `src/i18n`, então o layout é sempre o mesmo.
 *
 * Globals (perfil, currículo, configurações) caem para o padrão campo a
 * campo: dá para preencher o CMS aos poucos.
 */

import { cache } from "react";
import { CASE_STUDIES, type CaseStudy } from "@/data/case-studies";
import { PROJECTS, type Localized, type Project, type ProjectImage, type ProjectLogo } from "@/data/projects";
import { FEATURED_TECH, TECH_GROUPS, type TechGroupId } from "@/data/tech-stack";
import { FEATURES } from "@/config/features";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { EXPERIENCE_DATA, RESUME_CONTACT, STACK_GROUPS, type ExperienceId, type StackGroupId } from "@/i18n/resume-data";
import { cmsGet, mediaUrl, nowForPublishedFilter } from "./client";
import type {
  AllLocales,
  CmsAuthor,
  CmsCaseStudy,
  CmsCategory,
  CmsExperience,
  CmsList,
  CmsMedia,
  CmsPost,
  CmsProfile,
  CmsProject,
  CmsResume,
  CmsSiteSettings,
  CmsTechnology,
  Id,
  L,
  LexicalContent,
  Rel,
} from "./types";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const isDoc = <T extends object>(rel: Rel<T>): rel is T => typeof rel === "object" && rel !== null;

/** Primeiro texto não vazio */
const pick = (...values: (string | null | undefined)[]) => values.find((v) => typeof v === "string" && v.trim() !== "") ?? "";

/** Campo traduzido (locale=all) → Localized, com en/es caindo para pt */
function toLocalized(value: L): Localized {
  if (typeof value === "string") return { pt: value, en: value, es: value };
  const v = (value ?? {}) as AllLocales;
  const pt = v.pt ?? "";
  return { pt, en: v.en || pt, es: v.es || pt };
}

const hasText = (l: Localized) => Boolean(l.pt || l.en || l.es);

/** Texto num idioma, aceitando campo já resolvido (string) ou objeto locale=all */
function inLocale(value: L, lang: Locale): string {
  return typeof value === "string" ? value : toLocalized(value)[lang];
}

/** Item usado nos selos/ícones: slug do sprite ou nome livre */
function techKeys(stack: Rel<CmsTechnology>[] | null | undefined): string[] {
  return (stack ?? []).filter(isDoc).map((t) => t.slug || t.name);
}

function media(rel: Rel<CmsMedia>) {
  return isDoc(rel) && rel.url ? rel : undefined;
}

export interface ImageData {
  src: string;
  width: number;
  height: number;
  alt: string;
}

/** Imagem num idioma (para blog/SEO) */
function imageIn(rel: Rel<CmsMedia>, lang: Locale, size?: string): ImageData | undefined {
  const m = media(rel);
  if (!m) return undefined;
  const s = size ? m.sizes?.[size] : undefined;
  return {
    src: mediaUrl(s?.url || m.url)!,
    width: (s?.url && s.width) || m.width || 1200,
    height: (s?.url && s.height) || m.height || 630,
    alt: inLocale(m.alt, lang),
  };
}

/* ------------------------------------------------------------------ */
/* Projetos e estudos de caso                                          */
/* ------------------------------------------------------------------ */

function mapProject(doc: CmsProject): Project {
  const image = media(doc.image);
  const logo = media(doc.logo?.image);
  const problem = toLocalized(doc.problem);
  const list = (rows: CmsProject["roles"]) => (rows ?? []).map((r) => toLocalized(r.text)).filter(hasText);

  return {
    id: doc.slug,
    name: doc.name,
    ownership: doc.ownership,
    company: doc.company ?? undefined,
    problem: hasText(problem) ? problem : undefined,
    roles: list(doc.roles),
    highlights: list(doc.highlights),
    stack: techKeys(doc.stack),
    image: image
      ? ({
          src: mediaUrl(image.url)!,
          width: image.width ?? 1440,
          height: image.height ?? 900,
          alt: toLocalized(image.alt),
        } satisfies ProjectImage)
      : undefined,
    logo: logo
      ? ({ src: mediaUrl(logo.url)!, size: logo.width ?? 512, accent: doc.logo?.accent || "56, 189, 248" } satisfies ProjectLogo)
      : undefined,
    cover: doc.cover ?? undefined,
    status: doc.availability === "soon" ? "soon" : undefined,
    liveUrl: doc.liveUrl || undefined,
    repoUrl: doc.repoUrl || undefined,
    featured: Boolean(doc.featured),
    caseStudy: isDoc(doc.caseStudy) ? doc.caseStudy.slug : undefined,
  };
}

/** Projetos da home, na ordem do campo "order" do CMS */
export const getProjects = cache(async (): Promise<Project[]> => {
  const res = await cmsGet<CmsList<CmsProject>>(
    "/projects",
    { locale: "all", depth: 1, limit: 100, sort: "order", "where[_status][equals]": "published" },
    ["projects"]
  );
  return res ? res.docs.map(mapProject) : PROJECTS;
});

function mapCaseStudy(doc: CmsCaseStudy): CaseStudy {
  const paragraphs = (rows: CmsCaseStudy["context"]) => (rows ?? []).map((r) => toLocalized(r.text)).filter(hasText);
  const seoTitle = toLocalized(doc.seo?.title);
  const seoDescription = toLocalized(doc.seo?.description);
  const seoImage = media(doc.seo?.image);
  return {
    slug: doc.slug,
    name: doc.name,
    summary: toLocalized(doc.summary),
    stack: techKeys(doc.stack),
    sections: {
      context: paragraphs(doc.context),
      challenge: paragraphs(doc.challenge),
      role: paragraphs(doc.role),
      architecture: paragraphs(doc.architecture),
      results: paragraphs(doc.results),
    },
    seo: {
      title: hasText(seoTitle) ? seoTitle : undefined,
      description: hasText(seoDescription) ? seoDescription : undefined,
      image: seoImage ? mediaUrl(seoImage.url) : undefined,
    },
  };
}

export const getCaseStudies = cache(async (): Promise<CaseStudy[]> => {
  const res = await cmsGet<CmsList<CmsCaseStudy>>(
    "/case-studies",
    { locale: "all", depth: 1, limit: 100, sort: "order", "where[_status][equals]": "published" },
    ["case-studies"]
  );
  return res ? res.docs.map(mapCaseStudy) : CASE_STUDIES;
});

export async function getCaseStudy(slug: string) {
  return (await getCaseStudies()).find((c) => c.slug === slug);
}

/* ------------------------------------------------------------------ */
/* Tecnologias                                                         */
/* ------------------------------------------------------------------ */

export interface SkillsContent {
  featured: string[];
  groups: Record<TechGroupId, string[]>;
  resumeGroups: Record<StackGroupId, string[]>;
}

export const getSkills = cache(async (): Promise<SkillsContent> => {
  const res = await cmsGet<CmsList<CmsTechnology>>(
    "/technologies",
    { depth: 0, limit: 500, sort: "order" },
    ["technologies"]
  );
  if (!res) return { featured: [...FEATURED_TECH], groups: TECH_GROUPS, resumeGroups: STACK_GROUPS };

  const key = (t: CmsTechnology) => t.slug || t.name;
  const by = <G extends string>(field: "homeGroup" | "resumeGroup", groups: readonly G[]) =>
    Object.fromEntries(groups.map((g) => [g, res.docs.filter((t) => t[field] === g).map(key)])) as Record<G, string[]>;

  return {
    featured: res.docs.filter((t) => t.homeGroup === "featured").map(key),
    // Mesma ordem dos grupos dos arquivos estáticos
    groups: by("homeGroup", Object.keys(TECH_GROUPS) as TechGroupId[]),
    resumeGroups: by("resumeGroup", Object.keys(STACK_GROUPS) as StackGroupId[]),
  };
});

/* ------------------------------------------------------------------ */
/* Perfil (contato, hero, trabalho atual)                              */
/* ------------------------------------------------------------------ */

export interface ProfileContent {
  contact: { email: string; linkedin: string; github: string };
  location: string;
  resumePdf: string;
  hero: Dictionary["hero"];
  currentWork: Dictionary["currentWork"] & { company: string };
  learning: { name: string; url: string };
}

export const getProfile = cache(async (lang: Locale, t: Dictionary): Promise<ProfileContent> => {
  const p = (await cmsGet<CmsProfile>("/globals/profile", { locale: lang, depth: 1 }, ["profile"])) ?? {};
  const pdf = media(p.resumePdf);

  return {
    contact: {
      email: pick(p.email, RESUME_CONTACT.email),
      linkedin: pick(p.linkedin, RESUME_CONTACT.linkedin),
      github: pick(p.github, RESUME_CONTACT.github),
    },
    location: pick(p.location, t.resume.location),
    resumePdf: pick(mediaUrl(pdf?.url), t.resume.pdfFile),
    hero: {
      ...t.hero,
      greeting: pick(p.hero?.greeting, t.hero.greeting),
      role: pick(p.hero?.role, t.hero.role),
      title: pick(p.hero?.title, t.hero.title),
      text: pick(p.hero?.text, t.hero.text),
    },
    currentWork: {
      ...t.currentWork,
      company: pick(p.currentWork?.company, "HVEX"),
      text: pick(p.currentWork?.text, t.currentWork.text),
    },
    learning: { name: pick(p.learning?.name, "curso.dev"), url: pick(p.learning?.url, "https://curso.dev") },
  };
});

/* ------------------------------------------------------------------ */
/* Configurações                                                       */
/* ------------------------------------------------------------------ */

export interface SiteSettingsContent {
  title: string;
  description: string;
  blog: { enabled: boolean; title: string; description: string; postsPerPage: number };
}

export const getSiteSettings = cache(async (lang: Locale, t: Dictionary): Promise<SiteSettingsContent> => {
  const s = await cmsGet<CmsSiteSettings>("/globals/site-settings", { locale: lang, depth: 0 }, ["site-settings"]);
  return {
    title: pick(s?.title, t.meta.title),
    description: pick(s?.description, t.meta.description),
    blog: {
      enabled: s?.blog?.enabled ?? FEATURES.blog,
      title: pick(s?.blog?.title, t.blog.title),
      description: pick(s?.blog?.description, t.blog.description),
      postsPerPage: s?.blog?.postsPerPage || 9,
    },
  };
});

/* ------------------------------------------------------------------ */
/* Currículo                                                           */
/* ------------------------------------------------------------------ */

type ResumeDict = Dictionary["resume"];

export interface ExperienceView {
  id: string;
  company: string;
  place: string;
  role: string;
  /** Texto do período na tela, ex.: "Mai 2021 — Jun 2026" */
  period: string;
  bullets: string[];
  highlights: { name: string; text: string }[];
  current?: boolean;
  /** MM/AAAA (formato que os ATS reconhecem, usado no PDF) */
  start: string;
  end?: string;
  /** Cor "r, g, b" do marcador na linha do tempo */
  glow: string;
  stack: string[];
}

export type ResumeView = Omit<ResumeDict, "experience"> & {
  experience: ExperienceView[];
  stackGroups: ResumeDict["stackGroups"];
  /** Itens de cada grupo de "Tecnologias" */
  stackItems: Record<StackGroupId, string[]>;
  contact: ProfileContent["contact"];
};

const MONTHS: Record<Locale, string[]> = {
  pt: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  es: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
};

// Datas do CMS são salvas ao meio-dia UTC (seed) ou meia-noite local; UTC evita trocar o mês
const monthYear = (iso: string) => {
  const d = new Date(iso);
  return { m: d.getUTCMonth(), y: d.getUTCFullYear() };
};
const mmYYYY = (iso: string) => {
  const { m, y } = monthYear(iso);
  return `${String(m + 1).padStart(2, "0")}/${y}`;
};
const label = (iso: string, lang: Locale) => {
  const { m, y } = monthYear(iso);
  return `${MONTHS[lang][m]} ${y}`;
};

function mapExperience(doc: CmsExperience, lang: Locale, currentLabel: string): ExperienceView {
  const current = Boolean(doc.isCurrent) || !doc.endDate;
  return {
    id: String(doc.id),
    company: doc.company,
    place: doc.place ?? "",
    role: doc.role,
    period: `${label(doc.startDate, lang)} — ${current ? currentLabel.toLowerCase() : label(doc.endDate!, lang)}`,
    bullets: (doc.bullets ?? []).map((b) => b.text).filter(Boolean),
    highlights: (doc.highlights ?? []).filter((h) => h.name),
    current,
    start: mmYYYY(doc.startDate),
    end: current ? undefined : mmYYYY(doc.endDate!),
    glow: doc.glow || "56, 189, 248",
    stack: techKeys(doc.stack),
  };
}

export const getResume = cache(async (lang: Locale, t: Dictionary): Promise<ResumeView> => {
  const [experiences, resume, profile, skills] = await Promise.all([
    cmsGet<CmsList<CmsExperience>>(
      "/experiences",
      { locale: lang, depth: 1, limit: 100, sort: "-startDate" },
      ["experiences"]
    ),
    cmsGet<CmsResume>("/globals/resume", { locale: lang, depth: 0 }, ["resume"]),
    getProfile(lang, t),
    getSkills(),
  ]);

  const r = t.resume;
  const experience: ExperienceView[] = experiences
    ? experiences.docs.map((doc) => mapExperience(doc, lang, r.labels.current))
    : r.experience.map((job) => ({ ...job, ...EXPERIENCE_DATA[job.id as ExperienceId] }));

  const nonEmpty = <T,>(list: T[] | null | undefined, fallback: T[]) => (list && list.length > 0 ? list : fallback);

  return {
    ...r,
    location: profile.location,
    pdfFile: profile.resumePdf,
    contact: profile.contact,
    summary: pick(resume?.summary, r.summary),
    stats: nonEmpty(
      resume?.stats?.map((s) => ({ value: s.value, suffix: s.suffix ?? "", label: s.label })),
      r.stats
    ),
    education: nonEmpty(
      resume?.education?.map((e) => ({ title: e.title, school: e.school, period: e.period ?? "" })),
      r.education
    ),
    courses: nonEmpty(
      resume?.courses?.map((c) => ({ title: c.title, provider: c.provider ?? "", detail: c.detail ?? "" })),
      r.courses
    ),
    languages: nonEmpty(resume?.languages ?? undefined, r.languages),
    experience,
    stackItems: skills.resumeGroups,
  };
});

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */

export interface BlogCategory {
  id: Id;
  slug: string;
  name: string;
  description?: string;
}

export interface BlogAuthor {
  name: string;
  role?: string;
  bio?: string;
  avatar?: ImageData;
}

export interface BlogPostSummary {
  id: Id;
  slug: string;
  title: string;
  excerpt: string;
  cover?: ImageData;
  publishedAt?: string;
  updatedAt: string;
  readingTime?: number;
  categories: BlogCategory[];
  featured: boolean;
}

export interface BlogPost extends BlogPostSummary {
  content?: LexicalContent;
  tags: string[];
  author?: BlogAuthor;
  relatedIds: Id[];
  related: BlogPostSummary[];
  seo: { title?: string; description?: string; image?: ImageData };
}

const mapCategory = (c: CmsCategory): BlogCategory => ({
  id: c.id,
  slug: c.slug,
  name: c.name,
  description: c.description ?? undefined,
});

function mapPostSummary(doc: CmsPost, lang: Locale): BlogPostSummary {
  return {
    id: doc.id,
    slug: doc.slug,
    title: doc.title,
    excerpt: doc.excerpt ?? "",
    cover: imageIn(doc.coverImage, lang, "card"),
    publishedAt: doc.publishedAt ?? undefined,
    updatedAt: doc.updatedAt,
    readingTime: doc.readingTime ?? undefined,
    categories: (doc.categories ?? []).filter(isDoc).map(mapCategory),
    featured: Boolean(doc.featured),
  };
}

/** Filtros comuns: publicado e com data já passada (posts agendados ficam de fora) */
const publishedWhere = () => ({
  "where[_status][equals]": "published",
  "where[publishedAt][less_than_equal]": nowForPublishedFilter(),
});

export interface PostPage {
  posts: BlogPostSummary[];
  page: number;
  totalPages: number;
  totalDocs: number;
}

export async function getPosts(opts: {
  lang: Locale;
  page?: number;
  perPage: number;
  categoryId?: Id;
  excludeId?: Id;
}): Promise<PostPage> {
  const res = await cmsGet<CmsList<CmsPost>>(
    "/posts",
    {
      locale: opts.lang,
      depth: 1,
      limit: opts.perPage,
      page: opts.page ?? 1,
      sort: "-publishedAt",
      "select[content]": false,
      "select[relatedPosts]": false,
      ...publishedWhere(),
      "where[categories][in]": opts.categoryId,
      "where[id][not_equals]": opts.excludeId,
    },
    ["posts"]
  );
  if (!res) return { posts: [], page: 1, totalPages: 0, totalDocs: 0 };
  return {
    posts: res.docs.map((d) => mapPostSummary(d, opts.lang)),
    page: res.page,
    totalPages: res.totalPages,
    totalDocs: res.totalDocs,
  };
}

export const getPost = cache(async (slug: string, lang: Locale): Promise<BlogPost | undefined> => {
  const res = await cmsGet<CmsList<CmsPost>>(
    "/posts",
    { locale: lang, depth: 2, limit: 1, "where[slug][equals]": slug, ...publishedWhere() },
    ["posts"]
  );
  const doc = res?.docs[0];
  if (!doc) return undefined;

  const author = isDoc(doc.author) ? (doc.author as CmsAuthor) : undefined;
  const summary = mapPostSummary(doc, lang);
  const relatedDocs = (doc.relatedPosts ?? []).filter(isDoc) as CmsPost[];

  return {
    ...summary,
    cover: imageIn(doc.coverImage, lang),
    content: doc.content ?? undefined,
    tags: doc.tags ?? [],
    author: author
      ? {
          name: author.name,
          role: author.role ?? undefined,
          bio: author.bio ?? undefined,
          avatar: imageIn(author.avatar, lang, "thumbnail"),
        }
      : undefined,
    relatedIds: relatedDocs.map((d) => d.id),
    related: relatedDocs.map((d) => mapPostSummary(d, lang)),
    seo: {
      title: doc.seo?.title || undefined,
      description: doc.seo?.description || undefined,
      image: imageIn(doc.seo?.image, lang, "og"),
    },
  };
});

/** Relacionados escolhidos no CMS; senão, os mais recentes da mesma categoria */
export async function getRelatedPosts(post: BlogPost, lang: Locale): Promise<BlogPostSummary[]> {
  if (post.related.length > 0) return post.related;
  const res = await getPosts({ lang, perPage: 3, categoryId: post.categories[0]?.id, excludeId: post.id });
  return res.posts;
}

export const getCategories = cache(async (lang: Locale): Promise<BlogCategory[]> => {
  const res = await cmsGet<CmsList<CmsCategory>>(
    "/categories",
    { locale: lang, depth: 0, limit: 100, sort: "order" },
    ["categories"]
  );
  return res ? res.docs.map(mapCategory) : [];
});

/** Slugs e datas de todos os posts publicados (sitemap e geração estática) */
export const getAllPostSlugs = cache(async (): Promise<{ slug: string; updatedAt: string }[]> => {
  const res = await cmsGet<CmsList<Pick<CmsPost, "slug" | "updatedAt">>>(
    "/posts",
    {
      depth: 0,
      limit: 1000,
      "select[slug]": true,
      "select[updatedAt]": true,
      ...publishedWhere(),
    },
    ["posts"]
  );
  return res?.docs ?? [];
});
