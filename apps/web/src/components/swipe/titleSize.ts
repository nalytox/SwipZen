export type TitleSize = 'lg' | 'md' | 'sm'

const words = (title: string) => title.split(/\s+/)

export function titleSize(title: string): TitleSize {
  const longest = Math.max(...words(title).map((word) => word.length))
  if (longest > 15 || title.length > 70) return 'sm'
  if (longest > 12 || title.length > 40) return 'md'
  return 'lg'
}

// In em of the title font, rounded up within each group.
const LETTER_WIDTHS: [RegExp, number][] = [
  [/[ijlíI.,:()]/, 0.24],
  [/[frtJ/-]/, 0.37],
  [/[mwMW]/, 0.88],
  [/\p{Lu}/u, 0.68],
]
const OTHER_LETTER_WIDTH = 0.59

function letterWidth(letter: string): number {
  return LETTER_WIDTHS.find(([group]) => group.test(letter))?.[1] ?? OTHER_LETTER_WIDTH
}

// Of the longest one, in em: with it the title is as large as it can be without breaking a word.
export function wordWidth(title: string): number {
  return Math.max(
    ...words(title).map((word) => [...word].reduce((sum, letter) => sum + letterWidth(letter), 0)),
  )
}
