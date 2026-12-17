import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import App from '../src/App.vue'

describe('App', () => {
  it('muestra el nombre del producto', () => {
    expect(mount(App).text()).toContain('SwipZen')
  })
})
