/**
 * Liga/desliga partes do site sem apagar código.
 * Valores padrão: com a API configurada, "Configurações do site" no Payload
 * (aba Blog → "Mostrar o blog no menu") tem prioridade.
 */
export const FEATURES = {
  blog: true,
} as const;
