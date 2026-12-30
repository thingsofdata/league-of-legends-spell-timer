import { X509Certificate } from 'node:crypto'
import { expect, it } from 'vitest'
import { RIOT_ROOT_CERTIFICATE } from '../../src/shared/riot-certificate'

// Com outro certificado, o app recusa o jogo de todo mundo. A impressão digital é a do arquivo
// público da Riot: https://static.developer.riotgames.com/docs/lol/riotgames.pem
it('o certificado em que o app confia é o da Riot', () => {
  expect(new X509Certificate(RIOT_ROOT_CERTIFICATE).fingerprint256).toBe(
    'CA:8C:9D:32:5B:4C:DC:46:4C:6C:94:A5:85:C8:5E:91:EC:23:D4:0B:A5:BF:3A:E2:82:2B:95:1A:4A:50:4E:A3'
  )
})
