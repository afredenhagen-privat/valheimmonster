import { describe, expect, it } from 'vitest'
import { zahl } from './format.ts'

describe('zahl', () => {
  it('ganze Zahlen ohne Nachkommastelle', () => {
    expect(zahl(600, 'de')).toBe('600')
    expect(zahl(600, 'en')).toBe('600')
  })

  it('Deutsch mit Komma, Englisch mit Punkt', () => {
    expect(zahl(1.5, 'de')).toBe('1,5')
    expect(zahl(1.5, 'en')).toBe('1.5')
  })

  it('rundet auf eine Nachkommastelle', () => {
    expect(zahl(0.25, 'de')).toBe('0,3')
    expect(zahl(2.04, 'en')).toBe('2')
  })
})
