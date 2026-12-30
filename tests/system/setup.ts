import { copyFileSync, cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { createPackage, extractAll } from '@electron/asar'
import type { TestProject } from 'vitest/node'
import { RIOT_ROOT_CERTIFICATE } from '../../src/shared/riot-certificate'
import { selfSignedCertificate, type Certificate } from './certificate'

const root = resolve(import.meta.dirname, '../..')
const require = createRequire(import.meta.url)

export interface AppCommand {
  executablePath: string
  args: string[]
  packaged: boolean
}

declare module 'vitest' {
  interface ProvidedContext {
    /** Como abrir o app que confia na partida simulada. */
    command: AppCommand
    /** O certificado em que esse app confia. */
    trusted: Certificate
  }
}

/**
 * O app só aceita certificado assinado pela Riot, e a chave que assina é dela. Na cópia que vai ser
 * testada, entra o da partida simulada no lugar. A conferência em si continua ligada, e quem prova
 * que o certificado de verdade é o da Riot é tests/unit/riot-certificate.test.ts.
 */
function trust(appDir: string, certificate: string): void {
  const file = join(appDir, 'out/main/index.js')
  const parts = readFileSync(file, 'utf8').split(RIOT_ROOT_CERTIFICATE)
  if (parts.length !== 2) {
    throw new Error(`O certificado da Riot aparece ${parts.length - 1} vezes em ${file}, e não uma.`)
  }
  writeFileSync(file, parts.join(certificate))
}

/**
 * Sem SPELL_TIMER_BIN, testa uma cópia do build de `out/`. Com ele, testa o app já empacotado:
 * é assim que `scripts/testes-hml.sh` testa o `app.asar` que vai no zip.
 */
export default async function setup(project: TestProject): Promise<() => void> {
  const dir = mkdtempSync(join(tmpdir(), 'spell-timer-app-'))
  const appDir = join(dir, 'app')
  const trusted = selfSignedCertificate()
  const bin = process.env.SPELL_TIMER_BIN
  let restore = (): void => {}

  if (bin) {
    const asar = join(dirname(resolve(bin)), 'resources/app.asar')
    const original = join(dir, 'app.asar')
    copyFileSync(asar, original)
    restore = () => copyFileSync(original, asar)
    extractAll(original, appDir)
    trust(appDir, trusted.cert)
    await createPackage(appDir, asar)
  } else {
    cpSync(join(root, 'out'), join(appDir, 'out'), { recursive: true })
    cpSync(join(root, 'package.json'), join(appDir, 'package.json'))
    symlinkSync(join(root, 'node_modules'), join(appDir, 'node_modules'))
    trust(appDir, trusted.cert)
  }

  project.provide('trusted', trusted)
  project.provide('command', {
    executablePath: bin ? resolve(bin) : (require('electron') as string),
    args: bin ? [] : [appDir],
    packaged: Boolean(bin)
  })
  return () => {
    restore()
    rmSync(dir, { recursive: true, force: true })
  }
}
