/**
 * Cliente da API do Payload (api-sandrocarvalho-com-br).
 *
 * - Só roda no servidor (Server Components, rotas, sitemap).
 * - Sem `CMS_URL` (ex.: dev sem a API rodando) ou se a API falhar, devolve
 *   `null` e quem chamou usa o conteúdo estático de `src/data` e
 *   `src/i18n`. O site nunca quebra por causa da API.
 * - Cache: cada resposta fica em cache por 1 h (ISR) e é marcada com a tag
 *   `cms` + a tag do conteúdo (ex.: `posts`). Quando algo muda no admin, o
 *   Payload chama POST /api/revalidate e as páginas atualizam na hora.
 */

const CMS_URL = process.env.CMS_URL?.replace(/\/+$/, "");

/** Tempo máximo de cache sem aviso do CMS (segundos) */
export const CMS_REVALIDATE = 3600;

export const cmsEnabled = Boolean(CMS_URL);

type Query = Record<string, string | number | boolean | undefined | null>;

export async function cmsGet<T>(path: string, query: Query, tags: string[]): Promise<T | null> {
  if (!CMS_URL) return null;

  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null) qs.set(key, String(value));
  }
  const url = `${CMS_URL}/api${path}?${qs}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: CMS_REVALIDATE, tags: ["cms", ...tags] },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error(`[cms] ${res.status} em ${path}`);
      return null;
    }
    return (await res.json()) as T;
  } catch (err) {
    console.error(`[cms] falha em ${path}: ${(err as Error).message}`);
    return null;
  }
}

/** URL absoluta de um arquivo do CMS (R2 já vem absoluta; disco local vem relativa) */
export function mediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (/^https?:\/\//.test(url)) return url;
  return CMS_URL ? `${CMS_URL}${url}` : url;
}

/**
 * "Agora" arredondado para cima em janelas de 5 min: entra no filtro
 * `publishedAt <= agora` dos posts sem mudar a URL (e o cache) a cada
 * requisição. Post publicado aparece na hora; agendado, no máximo 5 min antes.
 */
export function nowForPublishedFilter() {
  const step = 5 * 60 * 1000;
  return new Date(Math.ceil(Date.now() / step) * step).toISOString();
}
