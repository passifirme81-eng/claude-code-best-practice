/**
 * Sorteio honesto.
 * Usa o gerador criptográfico do navegador, com rejeição da sobra: um simples
 * `valor % n` favoreceria os primeiros itens; descartando a faixa incompleta,
 * todos ficam com exatamente a mesma chance.
 */
export function randomInt(n: number): number {
  if (!Number.isInteger(n) || n < 1) throw new RangeError('randomInt exige n >= 1')
  const limit = Math.floor(2 ** 32 / n) * n
  const buf = new Uint32Array(1)
  do crypto.getRandomValues(buf)
  while (buf[0] >= limit)
  return buf[0] % n
}

export const pick = <T,>(items: readonly T[]): T => items[randomInt(items.length)]

/** Fisher-Yates. */
export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Quantos temas recentes ficam de fora do próximo sorteio. */
export const THEME_MEMORY = 12

/** Sorteia entre os que não saíram há pouco; com poucos itens, relaxa a regra. */
export function pickFresh<T extends { id: string }>(items: readonly T[], recent: readonly string[]): T {
  const keep = Math.min(THEME_MEMORY, items.length - 1)
  const blocked = new Set(keep > 0 ? recent.filter((id) => items.some((i) => i.id === id)).slice(-keep) : [])
  return pick(items.filter((i) => !blocked.has(i.id)))
}

export const uid = () => Array.from(crypto.getRandomValues(new Uint32Array(2)), (n) => n.toString(36)).join('')
