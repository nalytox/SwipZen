export type EmblemKind = 'company' | 'person'

// base is the lilac sheet, accent the other one and shade a darker lilac.
export type EmblemPaper = 'ground' | 'base' | 'accent' | 'shade'
export type EmblemLayer = { paper: EmblemPaper; d: string }

const FULL = 'M0 0H100V100H0z'

const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`

// Companies are straight cuts of two sheets that overlap in a thin seam.
const COMPANY: EmblemLayer[][] = [
  [
    { paper: 'base', d: 'M0 0H56V100H0z' },
    { paper: 'accent', d: 'M46 0H100V100H46z' },
  ],
  [
    { paper: 'base', d: 'M0 0H8L100 92V100H0z' },
    { paper: 'accent', d: 'M0 0H100V100H92L0 8z' },
  ],
  [
    { paper: 'base', d: 'M0 0H100V58H0z' },
    { paper: 'accent', d: 'M0 46H100V100H0z' },
  ],
  [
    { paper: 'base', d: 'M0 0H100V100H0zM30 50 50 70 70 50 50 30z' },
    { paper: 'accent', d: 'M50 18 82 50 50 82 18 50z' },
  ],
  [
    { paper: 'base', d: 'M0 0H56V56H0z' },
    { paper: 'base', d: 'M46 46H100V100H46z' },
    { paper: 'accent', d: 'M46 0H100V56H46z' },
    { paper: 'accent', d: 'M0 46H56V100H0z' },
  ],
  [
    { paper: 'base', d: 'M0 0H100V100H0L56 50z' },
    { paper: 'accent', d: 'M0 0V100L66 50z' },
  ],
  [
    { paper: 'base', d: 'M0 0H38V100H0z' },
    { paper: 'base', d: 'M62 0H100V100H62z' },
    { paper: 'accent', d: 'M28 0H72V100H28z' },
  ],
  [
    { paper: 'base', d: 'M0 0H100L0 100z' },
    { paper: 'accent', d: 'M100 0V100H0V90L90 0z' },
  ],
]

// People have the only curves: a head that crosses the cut of the shoulders.
const PERSON: EmblemLayer[][] = [
  { shoulders: 'M0 100 50 42 100 100z', head: circle(50, 36, 20) },
  { shoulders: 'M0 58H100V100H0z', head: circle(50, 42, 23) },
  { shoulders: 'M18 100V56H82V100z', head: circle(50, 38, 21) },
  { shoulders: 'M0 100V50L100 78V100z', head: circle(56, 38, 21) },
  { shoulders: circle(50, 108, 46), head: circle(50, 38, 21) },
].map(({ shoulders, head }) => [
  { paper: 'ground', d: FULL },
  { paper: 'shade', d: shoulders },
  { paper: 'accent', d: head },
])

// FNV-1a: the same name always gets the same emblem, in every screen and device.
function hash(text: string): number {
  let value = 2166136261
  for (const char of text) value = Math.imul(value ^ char.codePointAt(0)!, 16777619)
  return value >>> 0
}

export function emblemFor(seed: string, kind: EmblemKind) {
  const value = hash(seed)
  const layouts = kind === 'company' ? COMPANY : PERSON
  const flipX = ((value >>> 8) & 1) === 1
  // A person upside down is not a person.
  const flipY = kind === 'company' && ((value >>> 9) & 1) === 1
  return {
    layers: layouts[value % layouts.length]!,
    transform: `translate(${flipX ? 100 : 0} ${flipY ? 100 : 0}) scale(${flipX ? -1 : 1} ${flipY ? -1 : 1})`,
    isLight: ((value >>> 10) & 1) === 1,
  }
}
