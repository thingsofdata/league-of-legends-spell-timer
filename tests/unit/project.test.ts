import { describe, expect, it } from 'vitest'
import pkg from '../../package.json'
import { APP_LOCALES } from '../../src/shared/i18n'
import { MESSAGES } from '../../src/shared/i18n/messages'

// As duas armadilhas do README: nos dois casos o Windows bloqueou o app.
describe('empacotamento do Windows', () => {
  const win: { signAndEditExecutable?: boolean; target: Array<{ target: string }> } = pkg.build.win

  it('não desliga o signAndEditExecutable', () => {
    expect(win.signAndEditExecutable).not.toBe(false)
  })

  it('gera zip, e não o portable', () => {
    expect(win.target.map((t) => t.target)).toEqual(['zip'])
  })
})

describe('traduções', () => {
  const variables = (text: string): string[] => (text.match(/\{\w+\}/g) ?? []).sort()

  it('cada idioma tem os mesmos textos e as mesmas variáveis do português', () => {
    for (const locale of APP_LOCALES) {
      const translated: Record<string, string | undefined> = MESSAGES[locale]
      for (const [key, text] of Object.entries(MESSAGES.pt_BR)) {
        expect(translated[key], `${locale} ${key}`).toBeTruthy()
        expect(variables(translated[key] ?? ''), `${locale} ${key}`).toEqual(variables(text))
      }
    }
  })
})
