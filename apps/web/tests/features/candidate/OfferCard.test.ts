import type { JobOfferCard } from '@swipzen/shared/common'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import OfferCard from '../../../src/features/candidate/deck/OfferCard.vue'
import { SAMPLE_DECK } from '../../../src/features/candidate/sample'

function linesOf(changes: Partial<JobOfferCard>) {
  const wrapper = mount(OfferCard, { props: { offer: { ...SAMPLE_DECK[0]!, ...changes } } })
  return wrapper.findAll('p').map((line) => line.text())
}

describe('OfferCard', () => {
  it('muestra empresa, sueldo, lugar, contrato y resumen, en ese orden', () => {
    const offer: Partial<JobOfferCard> = {
      companyName: 'Vivero Los Coihues',
      salaryMin: 700_000,
      salaryMax: null,
      salaryCurrency: 'CLP',
      modality: 'HYBRID',
      location: 'Machalí',
      contractType: 'Honorarios',
      summary: 'Cuidarás las plantas del invernadero.',
    }
    expect(linesOf(offer)).toEqual([
      'Vivero Los Coihues',
      'Desde $700.000',
      'Híbrido en Machalí',
      'Honorarios',
      'Cuidarás las plantas del invernadero.',
    ])
  })

  it.each([
    ['Indefinido', 'Contrato indefinido'],
    ['Plazo fijo', 'Plazo fijo'],
    ['Por obra o faena', 'Por obra o faena'],
  ])('un contrato «%s» se lee «%s»', (contractType, expected) => {
    expect(linesOf({ contractType })).toContain(expected)
  })
})
