import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createProfileFromConfig,
  deleteProfile,
  loadProfiles,
  selectProfile,
  updateProfileFromConfig,
  updateProfileUi
} from '../../src/main/profiles'
import { cloneUiSettings, loadUiSettings, saveUiSettings } from '../../src/main/ui-settings'
import { loadUserConfig, saveUserConfig } from '../../src/main/user-config'
import type { UserConfig } from '../../src/shared/types'

// Troca só o que é do Electron: a pasta do usuário e a cifra do Windows.
const electron = vi.hoisted(() => ({ userData: '', canEncrypt: true }))
vi.mock('electron', () => ({
  app: { getPath: () => electron.userData },
  safeStorage: {
    isEncryptionAvailable: () => electron.canEncrypt,
    encryptString: (text: string) => Buffer.from(Array.from(text).reverse().join('')),
    decryptString: (data: Buffer) => Array.from(data.toString()).reverse().join('')
  }
}))

const FAKE_KEY = 'chave-de-mentira-do-teste'
const EXAMPLE_PROFILE_ID = 'apdo#godd@kr'

const config = (patch: Partial<UserConfig> = {}): UserConfig => ({
  gameName: 'Nome',
  tagLine: 'BR1',
  platform: 'br1',
  apiKey: FAKE_KEY,
  ...patch
})

const fileOf = (name: string): string => join(electron.userData, name)
const onDisk = (name: string): string => readFileSync(fileOf(name), 'utf8')

beforeEach(() => {
  electron.userData = mkdtempSync(join(tmpdir(), 'spell-timer-unit-'))
  electron.canEncrypt = true
})
afterEach(() => rmSync(electron.userData, { recursive: true, force: true }))

describe('perfis no disco', () => {
  it('na primeira vez traz só o perfil de exemplo', () => {
    expect(loadProfiles().profiles.map((p) => p.id)).toEqual([EXAMPLE_PROFILE_ID])
  })

  it('perfil criado continua lá ao abrir de novo, com a chave', () => {
    createProfileFromConfig(config())
    const { profiles, lastProfileId } = loadProfiles()
    expect(lastProfileId).toBe('nome#br1@br1')
    expect(profiles.find((p) => p.id === lastProfileId)).toMatchObject(config())
  })

  it('trocar o nome atualiza o perfil em vez de criar outro', () => {
    createProfileFromConfig(config())
    updateProfileFromConfig('nome#br1@br1', config({ gameName: 'Outro', apiKey: '' }))
    const mine = loadProfiles().profiles.filter((p) => p.id !== EXAMPLE_PROFILE_ID)
    expect(mine).toHaveLength(1)
    expect(mine[0]).toMatchObject({ id: 'outro#br1@br1', apiKey: FAKE_KEY })
  })

  it('perfil apagado não volta, nem o de exemplo', () => {
    createProfileFromConfig(config())
    deleteProfile('nome#br1@br1')
    deleteProfile(EXAMPLE_PROFILE_ID)
    expect(loadProfiles().profiles).toEqual([])
  })

  it('cada perfil guarda a própria aparência', () => {
    createProfileFromConfig(config())
    const ui = cloneUiSettings()
    ui.overlay.opacity = 0.5
    updateProfileUi('nome#br1@br1', ui)
    expect(selectProfile('nome#br1@br1').profile?.ui?.overlay.opacity).toBe(0.5)
  })

  it('arquivo estragado não impede o app de abrir', () => {
    for (const file of ['profiles.json', 'user-config.json', 'ui-settings.json']) {
      writeFileSync(fileOf(file), '{ quebrado')
    }
    expect(loadProfiles().profiles.map((p) => p.id)).toEqual([EXAMPLE_PROFILE_ID])
    expect(loadUserConfig().gameName).toBe('')
    expect(loadUiSettings()).toEqual(cloneUiSettings())
  })
})

describe('Riot API Key', () => {
  it('vai cifrada para o disco', () => {
    createProfileFromConfig(config())
    saveUserConfig(config())
    expect(onDisk('profiles.json')).not.toContain(FAKE_KEY)
    expect(onDisk('user-config.json')).not.toContain(FAKE_KEY)
    expect(loadUserConfig().apiKey).toBe(FAKE_KEY)
  })

  it('sem cifra disponível, não vai para o disco', () => {
    electron.canEncrypt = false
    createProfileFromConfig(config())
    expect(onDisk('profiles.json')).not.toContain(FAKE_KEY)
  })

  it('a da versão 0.1.0, em texto puro, continua valendo e passa a ficar cifrada', () => {
    const old = { ...config(), id: 'nome#br1@br1', lastUsedAt: 10 }
    writeFileSync(
      fileOf('profiles.json'),
      JSON.stringify({ profiles: [old], lastProfileId: old.id, suppressedBuiltinIds: [] })
    )
    writeFileSync(fileOf('user-config.json'), JSON.stringify(config()))
    expect(loadProfiles().profiles.find((p) => p.id === old.id)?.apiKey).toBe(FAKE_KEY)
    expect(loadUserConfig().apiKey).toBe(FAKE_KEY)
    expect(onDisk('profiles.json')).not.toContain(FAKE_KEY)
    expect(onDisk('user-config.json')).not.toContain(FAKE_KEY)
  })
})

it('opacidade e fonte fora do limite voltam ao padrão, para a janela não sumir', () => {
  const ui = cloneUiSettings()
  ui.overlay = { locked: false, opacity: 0, fontSize: 500 }
  expect(saveUiSettings(ui).overlay).toEqual(cloneUiSettings().overlay)
})
