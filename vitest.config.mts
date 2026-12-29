import { defineConfig } from 'vitest/config'
import type { Reporter, TestModule } from 'vitest/node'

/** Teste pulado não é teste aprovado: o Vitest sai com sucesso mesmo assim, então reprova aqui. */
const failOnSkipped: Reporter = {
  onTestRunEnd(modules: ReadonlyArray<TestModule>) {
    const skipped = modules.flatMap((module) => Array.from(module.children.allTests('skipped')))
    if (!skipped.length) return
    for (const test of skipped) console.error(`Teste pulado: ${test.fullName}`)
    process.exitCode = 1
  }
}

export default defineConfig({
  test: {
    allowOnly: false,
    reporters: ['default', failOnSkipped],
    projects: [
      { extends: true, test: { name: 'unit', include: ['tests/unit/**/*.test.ts'] } },
      { extends: true, test: { name: 'package', include: ['tests/package/**/*.test.ts'] } },
      {
        extends: true,
        test: {
          name: 'system',
          include: ['tests/system/**/*.test.ts'],
          globalSetup: 'tests/system/setup.ts',
          // O app usa a porta fixa do jogo (2999) e abre janelas: um arquivo por vez.
          fileParallelism: false,
          testTimeout: 60_000,
          hookTimeout: 60_000
        }
      }
    ]
  }
})
