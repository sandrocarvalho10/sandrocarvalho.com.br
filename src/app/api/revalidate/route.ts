import { timingSafeEqual } from "node:crypto"
import { revalidateTag } from "next/cache"

/**
 * Chamado pelo Payload (hook afterChange/afterDelete) quando o conteúdo muda.
 *
 *   POST /api/revalidate
 *   x-revalidate-secret: <REVALIDATE_SECRET>
 *   { "tags": ["posts"] }
 *
 * Expira na hora o cache dos fetches com essas tags (ver src/lib/cms/client.ts).
 */

const TAGS = new Set([
  "cms",
  "projects",
  "case-studies",
  "technologies",
  "experiences",
  "posts",
  "categories",
  "profile",
  "resume",
  "site-settings",
])

function validSecret(received: string | null) {
  const expected = process.env.REVALIDATE_SECRET
  if (!expected || !received) return false
  const a = Buffer.from(received)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(request: Request) {
  if (!validSecret(request.headers.get("x-revalidate-secret"))) {
    return Response.json({ ok: false }, { status: 401 })
  }

  const body = (await request.json().catch(() => ({}))) as { tags?: unknown }
  const requested = Array.isArray(body.tags) ? body.tags.filter((t): t is string => typeof t === "string" && TAGS.has(t)) : []
  const tags = requested.length > 0 ? requested : ["cms"]

  for (const tag of tags) revalidateTag(tag, { expire: 0 })
  return Response.json({ ok: true, revalidated: tags })
}
