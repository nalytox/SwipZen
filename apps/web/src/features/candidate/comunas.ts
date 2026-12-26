import { COMUNAS } from '@swipzen/shared/common'

const { compare } = new Intl.Collator('es')

// "San Carlos" alone does not say where it is. Once for the whole app: there are 346.
export const COMUNA_OPTIONS = COMUNAS.map(({ code, name, region }) => ({
  value: code,
  label: `${name}, ${region}`,
})).sort((a, b) => compare(a.label, b.label))

const NAMES = new Map(COMUNAS.map(({ code, name }) => [code, name]))

export const comunaName = (code: string) => NAMES.get(code)
