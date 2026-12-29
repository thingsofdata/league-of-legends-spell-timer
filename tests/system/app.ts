import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { _electron, type ElectronApplication, type Page } from 'playwright-core'

const root = resolve(import.meta.dirname, '../..')
const require = createRequire(import.meta.url)

/**
 * Sem SPELL_TIMER_BIN, abre o build de `out/`. Com ele, abre o app já empacotado:
 * é assim que `scripts/testes-hml.sh` testa o mesmo `app.asar` que vai no zip.
 */
function command(userData: string): { executablePath: string; args: string[] } {
  const packaged = process.env.SPELL_TIMER_BIN
  return {
    executablePath: packaged ? resolve(packaged) : (require('electron') as string),
    // --no-sandbox: o Linux do teste não deixa o Chromium criar a sandbox dele.
    args: ['--no-sandbox', `--user-data-dir=${userData}`, ...(packaged ? [] : [root])]
  }
}

export async function openApp(userData: string): Promise<{ app: ElectronApplication; main: Page }> {
  const app = await _electron.launch({ ...command(userData), cwd: userData })
  const isPackaged = await app.evaluate((electron) => electron.app.isPackaged)
  if (isPackaged !== Boolean(process.env.SPELL_TIMER_BIN)) {
    throw new Error(`O app aberto não é o que o teste pediu (empacotado: ${isPackaged}).`)
  }
  return { app, main: await app.firstWindow() }
}

/** Abre o app uma segunda vez com os mesmos dados e espera esse processo terminar. */
export function openAgain(userData: string): Promise<number | null> {
  const { executablePath, args } = command(userData)
  const child = spawn(executablePath, args, { cwd: userData, stdio: 'ignore' })
  return new Promise((done, fail) => {
    child.once('error', fail)
    child.once('exit', done)
  })
}

export async function openOverlay(app: ElectronApplication, main: Page): Promise<Page> {
  const opened = app.waitForEvent('window')
  await main.locator('.match-card[data-slot="live"]').click()
  const overlay = await opened
  await overlay.locator('.enemy').first().waitFor()
  return overlay
}

export const profilesFile = (userData: string): string => join(userData, 'profiles.json')
