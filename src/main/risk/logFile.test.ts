import { mkdtempSync, readdirSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { installLogTee } from './logFile'

describe('installLogTee', () => {
  const origConsole = globalThis.console
  afterEach(() => {
    globalThis.console = origConsole
  })

  it('stdout 写失败（EPIPE）不抛错，日志文件照写', () => {
    const dir = mkdtempSync(join(tmpdir(), 'lz-logfile-'))
    const warn = vi.fn(() => {
      throw Object.assign(new Error('EPIPE: broken pipe, write'), { code: 'EPIPE' })
    })
    globalThis.console = { ...origConsole, warn } as unknown as Console
    installLogTee(dir)

    expect(() => console.warn('第一次写入')).not.toThrow()
    expect(() => console.warn('第二次写入')).not.toThrow()
    expect(warn).toHaveBeenCalledTimes(1)

    const files = readdirSync(dir)
    expect(files).toHaveLength(1)
    const text = readFileSync(join(dir, files[0]), 'utf8')
    expect(text).toContain('第一次写入')
    expect(text).toContain('第二次写入')
  })
})
