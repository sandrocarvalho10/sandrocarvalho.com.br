import { Metadata, Viewport } from 'next'
import { notFound } from 'next/navigation'
import '../../styles/global.css'
import { archivo } from "@/fonts/index"
import { ParticleBackground } from "@/screens/components/particle-background"
import { htmlLang, isLocale, localePath, locales } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { getSiteSettings } from '@/lib/cms/content'

type Props = { params: Promise<{ lang: string }> }

// Gera as 3 versões no build. Idioma desconhecido vira 404 pelo notFound()
// do layout. Não usar `dynamicParams = false` aqui: ele vale também para as
// rotas filhas e bloqueia posts/estudos de caso criados no CMS depois do build.
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLocale(lang)) return {}
  const dict = getDictionary(lang)
  const t = dict.meta
  // Título/descrição padrão podem ser trocados no Payload (Configurações do site)
  const settings = await getSiteSettings(lang, dict)

  return {
    title: settings.title,
    description: settings.description,
    metadataBase: new URL('https://sandrocarvalho.com.br'),
    icons: {
      icon: '/icon/favicon-16x16.png',
    },
    alternates: {
      canonical: localePath(lang, '/'),
      languages: Object.fromEntries(locales.map((l) => [htmlLang[l], localePath(l, '/')])),
    },
    openGraph: {
      title: settings.title,
      description: settings.description,
      url: localePath(lang, '/'),
      siteName: 'Sandro Carvalho',
      locale: t.ogLocale,
      alternateLocale: locales.filter((l) => l !== lang).map((l) => getDictionary(l).meta.ogLocale),
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.title,
      description: settings.description,
    },
    other: {
      'msapplication-TileColor': '#FF8C00',
    },
  }
}

export const viewport: Viewport = {
  themeColor: '#ffffff',
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()

  return (
    <html lang={htmlLang[lang]} className={`${archivo.variable} ${archivo.className}`}>
      <body>
        <ParticleBackground />
        {children}
      </body>
    </html>
  )
}
