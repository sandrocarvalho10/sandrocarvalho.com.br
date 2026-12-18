// @ts-check

/**
 * Imagens vindas do CMS (Payload): domínio da API (uploads em disco) e o
 * domínio público do bucket R2. Lidos no build: passe CMS_URL e
 * CMS_MEDIA_URL também como build args no Docker.
 */
// O domínio padrão do bucket entra sempre: se CMS_MEDIA_URL apontar para outro
// host (ou vier de um build arg), as imagens de storage.* continuam liberadas.
const remoteOrigins = [
  ...new Set(
    [process.env.CMS_URL, process.env.CMS_MEDIA_URL, 'https://storage.sandrocarvalho.com.br'].filter(Boolean),
  ),
].map((url) => new URL(/** @type {string} */ (url)))

// Dev com a API local (CMS_URL=http://localhost:...): o otimizador do Next
// bloqueia IPs privados por segurança (SSRF). Libera só nesse caso.
const cmsIsLocal = remoteOrigins.some((u) => ['localhost', '127.0.0.1'].includes(u.hostname))

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    // ...
  },
  images: {
    // AVIF primeiro (menor), WebP como fallback
    formats: ['image/avif', 'image/webp'],
    // Imagens otimizadas ficam em cache por 30 dias
    minimumCacheTTL: 60 * 60 * 24 * 30,
    dangerouslyAllowLocalIP: cmsIsLocal,
    remotePatterns: remoteOrigins.map((u) => ({
      protocol: /** @type {'http' | 'https'} */ (u.protocol.replace(':', '')),
      hostname: u.hostname,
      port: u.port,
      pathname: '/**',
    })),
  },
}

module.exports = nextConfig
