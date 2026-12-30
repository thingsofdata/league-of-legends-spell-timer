import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { extractFile, getRawHeader, listPackage } from '@electron/asar'
import { beforeAll, describe, expect, it } from 'vitest'
import pkg from '../../package.json'

/** Pasta com o zip do Windows já extraído. Quem prepara é `scripts/testes-hml.sh`. */
const dir = process.env.UNZIPPED_APP ?? ''
const asar = join(dir, 'resources', 'app.asar')
let exe: Buffer

beforeAll(() => {
  if (!dir) throw new Error('Rode por scripts/testes-hml.sh, que gera e extrai o zip.')
  exe = readFileSync(join(dir, 'Spell Timer.exe'))
})

describe('zip do Windows', () => {
  it('traz um executável de Windows de 64 bits, com o nome e a versão do produto', () => {
    const header = exe.readUInt32LE(0x3c)
    expect(exe.toString('latin1', header, header + 4)).toBe('PE\0\0')
    expect(exe.readUInt16LE(header + 4)).toBe(0x8664)
    for (const text of ['Spell Timer', pkg.version]) {
      expect(exe.includes(Buffer.from(text, 'utf16le')), text).toBe(true)
    }
  })

  it('o executável guarda a assinatura certa do app.asar; com outra, o app não abre', () => {
    const hash = createHash('sha256').update(getRawHeader(asar).headerString).digest('hex')
    const entry = `{"file":"resources\\\\app.asar","alg":"SHA256","value":"${hash}"}`
    expect(exe.includes(Buffer.from(entry))).toBe(true)
  })

  it('leva as quatro janelas, o ícone e a versão do package.json', () => {
    const files = listPackage(asar, { isPack: false }).map((file) => file.replaceAll('\\', '/'))
    for (const page of ['index', 'overlay', 'settings', 'profile']) {
      expect(files).toContain(`/out/renderer/${page}.html`)
    }
    expect(existsSync(join(dir, 'resources', 'icon.ico'))).toBe(true)
    const packed = JSON.parse(extractFile(asar, 'package.json').toString()) as { version: string }
    expect(packed.version).toBe(pkg.version)
  })

  it('não leva código-fonte, teste, .env nem ferramenta de montagem', () => {
    const files = listPackage(asar, { isPack: false }).map((file) => file.replaceAll('\\', '/'))
    const allowed = /^\/(package\.json|out(\/.*)?|node_modules|node_modules\/dotenv(\/.*)?)$/
    expect(files.filter((file) => !allowed.test(file))).toEqual([])
    expect(files.filter((file) => /\.env|\.ts$|\.map$/.test(file))).toEqual([])
  })
})
