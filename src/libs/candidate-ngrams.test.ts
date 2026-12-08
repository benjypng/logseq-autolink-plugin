import { autolinkContent } from './autolink-content'
import { candidateNgrams } from './candidate-ngrams'
import { describe, expect, test } from 'bun:test'

Object.assign(globalThis, { logseq: { settings: { maxNGrams: 5 } } })

// Links `content` as the plugin does, with `pages` standing in for the graph.
// Page titles replace uuids so that the expected outputs stay readable.
const autolink = (content: string, pages: string[]): string => {
  const byName = new Map(pages.map((p) => [p.toLowerCase(), p]))
  const titles = new Map<string, string>()
  for (const c of candidateNgrams(content)) {
    const page = byName.get(c)
    if (page) titles.set(c, page)
  }
  return autolinkContent(content, titles)
}

describe('candidateNgrams', () => {
  test('also yields the n-grams without their leading elision', () => {
    expect(candidateNgrams("L'appel d'offre.")).toEqual([
      "l'appel",
      'appel',
      "l'appel d'offre",
      "appel d'offre",
      "d'offre",
      'offre',
    ])
  })

  test('yields no empty candidate for a detached apostrophe', () => {
    expect(candidateNgrams("L' appel")).toEqual(["l'", "l' appel", 'appel'])
  })

  test('also yields the n-grams without their trailing possessive', () => {
    expect(candidateNgrams("Claude Code's users' guide")).toEqual(
      expect.arrayContaining(['claude code', "claude code's users", 'users']),
    )
  })

  test('keeps the other contractions', () => {
    expect(candidateNgrams("Don't")).not.toContain('don')
  })
})

describe('autolink after an elision', () => {
  test('links the words that follow the apostrophes', () => {
    expect(autolink("L'appel d'offre.", ['Appel', 'Offre'])).toBe(
      "L'[[Appel]] d'[[Offre]].",
    )
  })

  test('prefers the longest page title', () => {
    expect(
      autolink("L'appel d'offre.", ['Appel', 'Offre', "Appel d'offre"]),
    ).toBe("L'[[Appel d'offre]].")
  })

  test('still links the titles that contain the elision', () => {
    expect(autolink("L'État pourvoit.", ["L'État", 'État'])).toBe(
      "[[L'État]] pourvoit.",
    )
  })
})

describe('autolink before a possessive', () => {
  test('links the word before the possessive', () => {
    expect(autolink("Logseq's plugin", ['Logseq'])).toBe("[[Logseq]]'s plugin")
  })

  test('links the title before the possessive', () => {
    expect(autolink("Claude Code's features", ['Claude Code'])).toBe(
      "[[Claude Code]]'s features",
    )
  })

  test('links the word before a plural possessive', () => {
    expect(autolink("The Beatles' songs", ['Beatles'])).toBe(
      "The [[Beatles]]' songs",
    )
  })

  test('still links the titles that contain the possessive', () => {
    expect(autolink("Ohm's law applies.", ["Ohm's law", 'Ohm'])).toBe(
      "[[Ohm's law]] applies.",
    )
  })
})
