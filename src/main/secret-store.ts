import { safeStorage } from 'electron'

/**
 * Guarda segredos (Riot API Key) cifrados no disco com o safeStorage do Electron.
 * No Windows usa DPAPI: so o seu usuario do Windows, nesta maquina, consegue decifrar.
 * Formato salvo: "enc:v1:<base64>".
 */
const PREFIX = 'enc:v1:'

export function isSecretStorageAvailable(): boolean {
  try {
    return safeStorage.isEncryptionAvailable()
  } catch {
    return false
  }
}

/** Cifra para gravar no JSON. Sem cifragem disponivel, nao grava a key (fica so na memoria). */
export function encryptSecret(plain: string): string {
  const value = plain.trim()
  if (!value || !isSecretStorageAvailable()) return ''
  return PREFIX + safeStorage.encryptString(value).toString('base64')
}

/**
 * Le o valor salvo. `legacyPlain` indica key antiga em texto puro (versoes ate 0.1.0),
 * que o chamador deve regravar cifrada.
 */
export function decryptSecret(stored: unknown): { value: string; legacyPlain: boolean } {
  if (typeof stored !== 'string' || !stored.trim()) return { value: '', legacyPlain: false }
  if (!stored.startsWith(PREFIX)) return { value: stored.trim(), legacyPlain: true }
  if (!isSecretStorageAvailable()) return { value: '', legacyPlain: false }
  try {
    const buffer = Buffer.from(stored.slice(PREFIX.length), 'base64')
    return { value: safeStorage.decryptString(buffer).trim(), legacyPlain: false }
  } catch {
    // Arquivo copiado de outro usuario/PC: nao da para decifrar; pede a key de novo.
    return { value: '', legacyPlain: false }
  }
}
