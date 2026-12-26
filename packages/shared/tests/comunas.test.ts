import { describe, expect, it } from 'vitest'
import { ComunaCodeSchema, COMUNAS, comunasWithin } from '../src/common'

describe('COMUNAS (D-028)', () => {
  it('son 346, cada una con su código de cinco dígitos', () => {
    expect(COMUNAS).toHaveLength(346)
    expect(new Set(COMUNAS.map(({ code }) => code)).size).toBe(346)
    expect(COMUNAS.filter(({ code }) => !/^\d{5}$/.test(code))).toEqual([])
  })

  it('cubren las 16 regiones, y cada una sabe la suya', () => {
    const regions = new Set(COMUNAS.map(({ region }) => region))
    expect(regions.size).toBe(16)
    expect(regions).not.toContain(undefined)
    expect(COMUNAS.find(({ code }) => code === '06101')).toMatchObject({
      name: 'Rancagua',
      region: "O'Higgins",
    })
  })

  it('todos los puntos caen dentro de Chile', () => {
    const isInChile = ({ lat, lng }: { lat: number; lng: number }) =>
      lat >= -63 && lat <= -17 && lng >= -110 && lng <= -58
    expect(COMUNAS.filter((comuna) => !isInChile(comuna))).toEqual([])
  })
})

describe('comunasWithin', () => {
  it('a 5 km de Rancagua está solo Rancagua', () => {
    expect(comunasWithin('06101', 5)).toEqual(['06101'])
  })

  it('a 10 km se suma Machalí, y Doñihue recién a 25', () => {
    expect(comunasWithin('06101', 10)).toEqual(expect.arrayContaining(['06101', '06108']))
    expect(comunasWithin('06101', 10)).not.toContain('06105')
    expect(comunasWithin('06101', 25)).toContain('06105')
  })

  it('a 5 km de Santiago están sus vecinas del centro', () => {
    const names = comunasWithin('13101', 5).map(
      (code) => COMUNAS.find((comuna) => comuna.code === code)?.name,
    )
    expect(names.sort()).toEqual([
      'Estación Central',
      'Independencia',
      'Pedro Aguirre Cerda',
      'Quinta Normal',
      'Recoleta',
      'Santiago',
    ])
  })

  // Distancias reales entre pueblos de todo el país: si un punto se corre, alguna deja de calzar.
  it.each([
    ['Arica', 'Iquique', 193],
    ['Catemu', 'Llaillay', 7],
    ['Santiago', 'Valparaíso', 101],
    ['Santiago', 'Rancagua', 80],
    ['Concepción', 'Talcahuano', 12],
    ['Puerto Montt', 'Puerto Varas', 17],
    ['Punta Arenas', 'Natales', 191],
  ])('%s y %s están a unos %i km', (from, to, km) => {
    const codeOf = (name: string) => COMUNAS.find((comuna) => comuna.name === name)?.code ?? ''
    expect(comunasWithin(codeOf(from), km * 1.15)).toContain(codeOf(to))
    expect(comunasWithin(codeOf(from), km * 0.85)).not.toContain(codeOf(to))
  })

  it('un código que no existe no tiene ninguna cerca', () => {
    expect(comunasWithin('99999', 100)).toEqual([])
  })
})

describe('ComunaCodeSchema', () => {
  it('acepta el código de una comuna', () => {
    expect(ComunaCodeSchema.parse('06101')).toBe('06101')
  })

  it.each(['99999', 'Rancagua', '6101', '', undefined])(
    'rechaza %j y pide elegir de la lista',
    (value) => {
      const result = ComunaCodeSchema.safeParse(value)
      expect(result.error?.issues.map(({ message }) => message)).toEqual([
        'Elige una comuna de la lista.',
      ])
    },
  )
})
