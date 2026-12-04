import { expect, test } from 'bun:test'
import { deepseekEnvironment, deepseekReadiness } from './config'

test('requires a nonblank DeepSeek key instead of borrowing Claude credentials', () => {
  for (const key of [undefined, '', '  ']) {
    const env = { DEEPSEEK_API_KEY: key, ANTHROPIC_API_KEY: 'claude-key' }
    expect(deepseekReadiness(env).status).toBe('unavailable')
    expect(() => deepseekEnvironment(env)).toThrow('DEEPSEEK_API_KEY')
  }
})

test('routes only the child process to DeepSeek and clears conflicting Claude auth', () => {
  const original = {
    DEEPSEEK_API_KEY: 'test-key',
    ANTHROPIC_API_KEY: 'claude-key',
    ANTHROPIC_AUTH_TOKEN: 'claude-token',
    CLAUDE_CODE_OAUTH_TOKEN: 'oauth',
    ANTHROPIC_BASE_URL: 'https://example.invalid',
    CLAUDE_CODE_USE_BEDROCK: '1',
    CLAUDE_CODE_USE_VERTEX: '1',
    CLAUDE_CODE_USE_FOUNDRY: '1',
    PATH: '/bin'
  }
  const env = deepseekEnvironment(original)
  expect(env.ANTHROPIC_BASE_URL).toBe('https://api.deepseek.com/anthropic')
  expect(env.ANTHROPIC_AUTH_TOKEN).toBe('test-key')
  expect(env.ANTHROPIC_API_KEY).toBeUndefined()
  expect(env.CLAUDE_CODE_OAUTH_TOKEN).toBeUndefined()
  expect(env.CLAUDE_CODE_USE_BEDROCK).toBeUndefined()
  expect(env.CLAUDE_CODE_USE_VERTEX).toBeUndefined()
  expect(env.CLAUDE_CODE_USE_FOUNDRY).toBeUndefined()
  expect(env.ANTHROPIC_DEFAULT_OPUS_MODEL).toBe('deepseek-v4-pro')
  expect(env.CLAUDE_CODE_SUBAGENT_MODEL).toBe('deepseek-flash')
  expect(env.PATH).toBe('/bin')
  expect(original.ANTHROPIC_AUTH_TOKEN).toBe('claude-token')
  expect(original.ANTHROPIC_BASE_URL).toBe('https://example.invalid')
})
