import { describe, expect, it } from 'vitest'
import { isProfileComplete } from '../src/common'

const full = {
  firstName: 'Ana',
  lastName: 'Pérez',
  phone: '+56912345678',
  city: 'Rancagua',
  country: 'Chile',
  profession: 'Ingeniera',
}

describe('isProfileComplete', () => {
  it('es true con todo lleno', () => {
    expect(isProfileComplete(full)).toBe(true)
  })

  it('trata solo espacios como vacío', () => {
    expect(isProfileComplete({ ...full, phone: '  ' })).toBe(false)
  })

  it.each(Object.keys(full))('es false si falta %s', (key) => {
    expect(isProfileComplete({ ...full, [key]: null })).toBe(false)
    expect(isProfileComplete({ ...full, [key]: undefined })).toBe(false)
  })

  it('es false con un objeto vacío', () => {
    expect(isProfileComplete({})).toBe(false)
  })
})
