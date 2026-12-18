/**
 * Formato das respostas da API do Payload usadas pelo site (subconjunto de
 * api-sandrocarvalho-com-br/src/payload-types.ts).
 *
 * Com `locale=all`, campos traduzidos vêm como `{ pt, en, es }`; com
 * `locale=<idioma>`, vêm como texto (com fallback para o português).
 */

import type { Locale } from "@/i18n/config";

export type Id = string | number;
export type AllLocales<T = string> = Partial<Record<Locale, T | null>>;
/** Campo traduzido: texto (locale=<idioma>) ou objeto (locale=all) */
export type L<T = string> = T | AllLocales<T> | null | undefined;

export interface CmsList<T> {
  docs: T[];
  totalDocs: number;
  totalPages: number;
  page: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface CmsMedia {
  id: Id;
  url?: string | null;
  alt?: L;
  width?: number | null;
  height?: number | null;
  mimeType?: string | null;
  filename?: string | null;
  sizes?: Record<string, { url?: string | null; width?: number | null; height?: number | null }>;
}

/** Relação: só o id (depth=0 / sem acesso) ou o documento */
export type Rel<T> = Id | T | null | undefined;

export interface CmsTechnology {
  id: Id;
  name: string;
  slug?: string | null;
  homeGroup?: "featured" | "frontend" | "data" | "testing" | "tooling" | null;
  resumeGroup?: "frontend" | "state" | "ui" | "forms" | "devops" | "tooling" | null;
  order?: number | null;
}

type TextRow = { id?: string; text?: L };

export interface CmsCaseStudy {
  id: Id;
  name: string;
  slug: string;
  summary?: L;
  stack?: Rel<CmsTechnology>[] | null;
  context?: TextRow[] | null;
  challenge?: TextRow[] | null;
  role?: TextRow[] | null;
  architecture?: TextRow[] | null;
  results?: TextRow[] | null;
  seo?: { title?: L; description?: L; image?: Rel<CmsMedia> } | null;
}

export interface CmsProject {
  id: Id;
  name: string;
  slug: string;
  ownership: "author" | "work" | "employer";
  company?: string | null;
  problem?: L;
  roles?: TextRow[] | null;
  highlights?: TextRow[] | null;
  stack?: Rel<CmsTechnology>[] | null;
  image?: Rel<CmsMedia>;
  logo?: { image?: Rel<CmsMedia>; accent?: string | null } | null;
  cover?: "download" | "messages" | "folders" | null;
  availability?: "live" | "soon" | null;
  featured?: boolean | null;
  liveUrl?: string | null;
  repoUrl?: string | null;
  caseStudy?: Rel<CmsCaseStudy>;
}

export interface CmsExperience {
  id: Id;
  company: string;
  place?: string | null;
  role: string;
  startDate: string;
  endDate?: string | null;
  isCurrent?: boolean | null;
  bullets?: { text: string }[] | null;
  highlights?: { name: string; text: string }[] | null;
  stack?: Rel<CmsTechnology>[] | null;
  glow?: string | null;
}

export interface CmsProfile {
  email?: string | null;
  location?: string | null;
  linkedin?: string | null;
  github?: string | null;
  resumePdf?: Rel<CmsMedia>;
  hero?: { greeting?: string | null; role?: string | null; title?: string | null; text?: string | null } | null;
  currentWork?: { company?: string | null; text?: string | null } | null;
  learning?: { name?: string | null; url?: string | null } | null;
}

export interface CmsResume {
  summary?: string | null;
  stats?: { value: number; suffix?: string | null; label: string }[] | null;
  education?: { title: string; school: string; period?: string | null }[] | null;
  courses?: { title: string; provider?: string | null; detail?: string | null }[] | null;
  languages?: { name: string; level: string }[] | null;
}

export interface CmsSiteSettings {
  title?: string | null;
  description?: string | null;
  blog?: {
    enabled?: boolean | null;
    title?: string | null;
    description?: string | null;
    postsPerPage?: number | null;
  } | null;
}

export interface CmsCategory {
  id: Id;
  name: string;
  slug: string;
  description?: string | null;
}

export interface CmsAuthor {
  id: Id;
  name: string;
  role?: string | null;
  bio?: string | null;
  avatar?: Rel<CmsMedia>;
}

/** Nó do editor Lexical (rich text) */
export interface LexicalNode {
  type: string;
  version?: number;
  children?: LexicalNode[];
  text?: string;
  format?: number | string;
  tag?: string;
  listType?: "bullet" | "number" | "check";
  checked?: boolean;
  start?: number;
  url?: string;
  // link/autolink, upload e blocos guardam dados aqui
  fields?: Record<string, unknown> & {
    url?: string;
    newTab?: boolean;
    linkType?: "custom" | "internal";
    doc?: { relationTo?: string; value?: Rel<{ slug?: string }> };
    blockType?: string;
    code?: string;
    language?: string;
  };
  relationTo?: string;
  value?: Rel<CmsMedia>;
}

export interface LexicalContent {
  root: LexicalNode;
}

export interface CmsPost {
  id: Id;
  title: string;
  slug: string;
  excerpt?: string | null;
  coverImage?: Rel<CmsMedia>;
  content?: LexicalContent | null;
  publishedAt?: string | null;
  updatedAt: string;
  readingTime?: number | null;
  categories?: Rel<CmsCategory>[] | null;
  tags?: string[] | null;
  author?: Rel<CmsAuthor>;
  featured?: boolean | null;
  relatedPosts?: Rel<CmsPost>[] | null;
  seo?: { title?: string | null; description?: string | null; image?: Rel<CmsMedia> } | null;
}
