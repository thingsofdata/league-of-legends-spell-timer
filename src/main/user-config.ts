import { app } from 'electron'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'
import { join } from 'path'
import type { UserConfig } from '../shared/types'
import { decryptSecret, encryptSecret } from './secret-store'

const DEFAULT_USER_CONFIG: UserConfig = {
  gameName: '',
  tagLine: '',
  platform: 'br1',
  apiKey: ''
}

function configPath(): string {
  return join(app.getPath('userData'), 'user-config.json')
}

export function loadUserConfig(): UserConfig {
  const path = configPath()
  if (!existsSync(path)) {
    return { ...DEFAULT_USER_CONFIG }
  }

  try {
    const raw = JSON.parse(readFileSync(path, 'utf8')) as Partial<UserConfig>
    const apiKey = decryptSecret(raw.apiKey)
    const config: UserConfig = {
      gameName: typeof raw.gameName === 'string' ? raw.gameName : '',
      tagLine: typeof raw.tagLine === 'string' ? raw.tagLine : '',
      platform: typeof raw.platform === 'string' ? raw.platform : 'br1',
      apiKey: apiKey.value
    }
    // Key antiga em texto puro: regrava cifrada na hora.
    return apiKey.legacyPlain ? saveUserConfig(config) : config
  } catch {
    return { ...DEFAULT_USER_CONFIG }
  }
}

export function saveUserConfig(next: UserConfig): UserConfig {
  const path = configPath()
  const dir = app.getPath('userData')
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true })
  }

  const normalized: UserConfig = {
    gameName: next.gameName.trim(),
    tagLine: next.tagLine.trim(),
    platform: next.platform,
    apiKey: next.apiKey.trim()
  }

  // A API Key vai cifrada para o disco (safeStorage); o retorno segue em texto puro para uso em memoria.
  const onDisk = { ...normalized, apiKey: encryptSecret(normalized.apiKey) }
  writeFileSync(path, JSON.stringify(onDisk, null, 2), 'utf8')
  return normalized
}
