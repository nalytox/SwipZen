import { mount } from '@vue/test-utils'
import { APPLICATION_STATUSES, type ApplicationStatus, type Role } from '@swipzen/shared/common'
import { describe, expect, it } from 'vitest'
import StatusLine from '../../../src/components/ui/StatusLine.vue'

const NAME = 'Mercado Quilla'

const line = (status: ApplicationStatus, audience?: Role) =>
  mount(StatusLine, { props: { status, name: NAME, audience } })

describe('StatusLine', () => {
  it.each<[Role, ApplicationStatus, string]>([
    ['CANDIDATE', 'PENDING', 'Mercado Quilla aún no responde'],
    ['CANDIDATE', 'ACCEPTED', 'Le interesas a Mercado Quilla'],
    ['CANDIDATE', 'MATCH', 'Hiciste Match con Mercado Quilla'],
    ['CANDIDATE', 'REJECTED', 'Mercado Quilla no siguió contigo'],
    ['CANDIDATE', 'WITHDRAWN', 'Te retiraste de Mercado Quilla'],
    ['EMPLOYER', 'PENDING', 'Falta tu respuesta'],
    ['EMPLOYER', 'ACCEPTED', 'Falta que Mercado Quilla confirme'],
    ['EMPLOYER', 'MATCH', 'Hiciste Match con Mercado Quilla'],
    ['EMPLOYER', 'REJECTED', 'Rechazaste esta postulación'],
    ['EMPLOYER', 'WITHDRAWN', 'Mercado Quilla se retiró'],
  ])('para %s, %s se lee "%s"', (audience, status, phrase) => {
    expect(line(status, audience).text()).toBe(phrase)
  })

  it('sin decir para quién, habla al candidato', () => {
    expect(line('PENDING').text()).toBe('Mercado Quilla aún no responde')
  })

  it.each(['CANDIDATE', 'EMPLOYER'] as const)('%s ve un dibujo distinto por estado', (audience) => {
    const drawings = APPLICATION_STATUSES.map((status) => line(status, audience).get('svg').html())

    expect(new Set(drawings).size).toBe(APPLICATION_STATUSES.length)
  })

  it.each(['CANDIDATE', 'EMPLOYER'] as const)(
    '%s: con la respuesta de los dos, las mitades se alinean solo si hay Match',
    (audience) => {
      const isAligned = (status: ApplicationStatus) => {
        const halves = line(status, audience).findAll('path')
        expect(halves).toHaveLength(2)
        return halves[0]!.attributes('transform') === halves[1]!.attributes('transform')
      }

      expect(isAligned('ACCEPTED')).toBe(false)
      expect(isAligned('MATCH')).toBe(true)
    },
  )

  it('en una pendiente, cada parte ve llena la mitad de quien postuló', () => {
    const outlined = (audience: Role) =>
      line('PENDING', audience)
        .findAll('path')
        .map((half) => half.classes().includes('fill-none'))

    expect(outlined('CANDIDATE')).toEqual([true, false])
    expect(outlined('EMPLOYER')).toEqual([false, true])
  })

  it('lleva sobre la frase lo que se le ponga, como el cargo', () => {
    const wrapper = mount(StatusLine, {
      props: { status: 'PENDING', name: NAME },
      slots: { default: '<h3>Soporte técnico</h3>' },
    })

    expect(wrapper.text()).toBe('Soporte técnicoMercado Quilla aún no responde')
  })
})
