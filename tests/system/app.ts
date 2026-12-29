import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { _electron, type ElectronApplication, type Page } from 'playwright-core'
import { inject } from 'vitest'

function command(userData: string): { executablePath: string; args: string[] } {
  const { executablePath, args } = inject('command')
  // --no-sandbox: o Linux do teste não deixa o Chromium criar a sandbox dele.
  return { executablePath, args: ['--no-sandbox', `--user-data-dir=${userData}`, ...args] }
}

export async function openApp(
  userData: string
): Promise<{ app: ElectronApplication; main: Page }> {
  const app = await _electron.launch({ ...command(userData), cwd: userData })
  const isPackaged = await app.evaluate((electron) => electron.app.isPackaged)
  if (isPackaged !== inject('command').packaged) {
    throw new Error(`O app aberto não é o que o teste pediu (empacotado: ${isPackaged}).`)
  }
  return { app, main: await app.firstWindow() }
}

/** Abre o app uma segunda vez com os mesmos dados e espera esse processo terminar. */
export function openAgain(userData: string): Promise<number | null> {
  const { executablePath, args } = command(userData)
  // Sem o limite, uma segunda cópia que não fecha ficaria aberta depois do teste.
  const child = spawn(executablePath, args, { cwd: userData, stdio: 'ignore', timeout: 30_000 })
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

const WATCHED = ['show', 'showInactive', 'focus', 'setIgnoreMouseEvents'] as const
export type WindowCall = [(typeof WATCHED)[number], ...unknown[]]

/** Anota o que o app pede ao sistema para cada janela aberta daqui para a frente. */
export async function watchWindows(app: ElectronApplication): Promise<() => Promise<WindowCall[]>> {
  await app.evaluate((electron, watched) => {
    const calls: unknown[] = []
    Object.assign(globalThis, { windowCalls: calls })
    electron.app.on('browser-window-created', (_event, win) => {
      const methods = win as unknown as Record<string, (...args: unknown[]) => unknown>
      for (const name of watched) {
        const original = methods[name].bind(win)
        methods[name] = (...args) => {
          calls.push([name, ...args])
          return original(...args)
        }
      }
    })
  }, WATCHED)
  return () =>
    app.evaluate(() => (globalThis as unknown as { windowCalls: WindowCall[] }).windowCalls)
}

export const profilesFile = (userData: string): string => join(userData, 'profiles.json')
