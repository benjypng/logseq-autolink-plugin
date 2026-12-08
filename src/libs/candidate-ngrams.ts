import { MASK_RE } from '../constants'

export const candidateNgrams = (content: string): string[] => {
  const words =
    content
      .replace(MASK_RE, ' ')
      .match(/(?:^|(?<=[^\p{L}\p{N}@]))@?[\p{L}\p{N}][\p{L}\p{N}'-]*/gu) ?? []
  const set = new Set<string>()
  for (let i = 0; i < words.length; i++)
    for (
      let n = 1;
      n <= (logseq.settings?.maxNGrams as number) && i + n <= words.length;
      n++
    ) {
      const ngram = words
        .slice(i, i + n)
        .join(' ')
        .toLowerCase()
      set.add(ngram)
      // Also try without a leading elision: "l'appel d'offre" -> "appel d'offre"
      set.add(ngram.replace(/^[^\s']+'(?=\S)/, ''))
      // Also try without a trailing possessive: "logseq's" -> "logseq"
      set.add(ngram.replace(/(?:'s|(?<=s)')$/, ''))
    }
  return [...set]
}
