# CMS (Payload) — como o site consome a API

O conteúdo do site é gerenciado no Payload (repositório `api-sandrocarvalho-com-br`).
O site continua funcionando sem a API: cada função cai no conteúdo estático de
`src/data` e `src/i18n` se `CMS_URL` não estiver definido ou se a API falhar.

```
Admin do Payload ──salvar──▶ hook afterChange ──POST /api/revalidate──▶ site
                                                   (x-revalidate-secret)      │
site ◀──── GET /api/<coleção>?locale=… (cache 1 h, tags) ──── API ◀───────────┘
```

## O que vem de onde

| No site | No Payload | Fallback (sem API) |
|---|---|---|
| Cards de projetos (home) | Coleção **Projetos** (ordem = campo "order"; "Destaque" = card ao lado de "Atualmente trabalhando") | `src/data/projects.ts` |
| Estudo de caso `/projetos/<slug>` e card largo da home | Coleção **Estudos de caso** (o card da home é o estudo ligado ao projeto em destaque) | `src/data/case-studies.ts` |
| Card "Tecnologias" e ícones do avatar | Coleção **Tecnologias** → "Onde aparece na home" | `src/data/tech-stack.ts` |
| Tecnologias do currículo | Coleção **Tecnologias** → "Grupo no currículo" | `STACK_GROUPS` em `src/i18n/resume-data.ts` |
| Experiência profissional | Coleção **Experiências** (período gerado das datas, por idioma) | dicionários + `EXPERIENCE_DATA` |
| Resumo, números, formação, cursos, idiomas | Global **Currículo** | dicionários (`resume`) |
| Hero, trabalho atual, "estudando agora", contatos, PDF do CV | Global **Perfil e home** (campo a campo) | dicionários + `RESUME_CONTACT` |
| Título/descrição padrão, blog ligado no menu, posts por página | Global **Configurações do site** | dicionários (`meta`, `blog`) + `src/config/features.ts` |
| Blog `/blog`, `/blog/<slug>`, `/blog/categoria/<slug>` | Coleções **Posts**, **Categorias**, **Autores** | sem API: lista vazia |

Textos de interface (rótulos, botões, títulos de seção) continuam nos dicionários.

Tecnologias: o campo `slug` é o id do ícone no sprite `public/icons/tech.svg`
(ver `src/screens/components/tech-icons.ts`). Sem slug, o selo mostra só o nome.

## Código

| Arquivo | Papel |
|---|---|
| `src/lib/cms/client.ts` | `cmsGet` (fetch com cache de 1 h e tags `cms` + coleção), `mediaUrl` |
| `src/lib/cms/types.ts` | Formato das respostas da API |
| `src/lib/cms/content.ts` | Busca + conversão para os tipos dos componentes + fallback |
| `src/screens/blog/rich-text.tsx` | Renderiza o rich text (Lexical) com o visual do site |
| `src/app/api/revalidate/route.ts` | Webhook chamado pelo Payload |
| `src/app/sitemap.ts`, `src/app/robots.ts` | SEO (inclui posts e estudos de caso) |

Idiomas: projetos e estudos de caso são buscados com `locale=all` (viram
`Localized`); o resto com `locale=<idioma>`. Campo vazio em en/es cai para pt.

## Cache e atualização

- Páginas: ISR com `revalidate = 3600`. Sem aviso do CMS, atualizam em até 1 h.
- Ao salvar no admin, o Payload chama `POST /api/revalidate` com as tags da
  coleção e o site atualiza na próxima visita (testado: ~1 s).
- Posts/estudos de caso novos não precisam de deploy (`dynamicParams = true`).
- Posts agendados: publique com "Publicado em" no futuro; aparecem sozinhos
  (filtro `publishedAt <= agora`, janela de 5 min).

## Variáveis de ambiente

| Variável | Onde | Uso |
|---|---|---|
| `CMS_URL` | build **e** runtime | URL da API (ex.: `https://api.sandrocarvalho.com.br`). Vazio = conteúdo estático |
| `CMS_MEDIA_URL` | build | Domínio público das imagens (R2), liberado no `next/image` |
| `REVALIDATE_SECRET` | runtime | Igual ao da API; protege `/api/revalidate` |

No GitHub Actions: crie as *variables* `CMS_URL` e `CMS_MEDIA_URL` (Settings →
Secrets and variables → Actions → Variables). No servidor: `REVALIDATE_SECRET`
(e opcionalmente `CMS_URL`) no `.env` ao lado do `docker-compose.yml`.

## Dev local

```bash
# API (outra porta, para não colidir com o site)
cd ../api-sandrocarvalho-com-br && pnpm dev -- -p 3001
# Site
CMS_URL=http://localhost:3001 pnpm dev
```

Com `CMS_URL` apontando para `localhost`, o `next.config.js` libera o
otimizador de imagens para IP local (bloqueado por padrão contra SSRF).
