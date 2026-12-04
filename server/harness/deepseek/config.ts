import type { Model, HarnessAvailability } from '@/lib/types'

export const DEEPSEEK_DEFAULT_MODEL = 'deepseek-flash[1m]'

export const deepseekModels: Model[] = [
  {
    value: DEEPSEEK_DEFAULT_MODEL,
    displayName: 'DeepSeek Flash',
    description: 'DeepSeek Flash with a 1M context window'
  },
  { value: 'deepseek-v4-pro', displayName: 'DeepSeek V4 Pro', description: 'DeepSeek V4 Pro' }
]

export function deepseekReadiness(env: Record<string, string | undefined>): HarnessAvailability {
  return env.DEEPSEEK_API_KEY?.trim()
    ? { status: 'available' }
    : {
        status: 'unavailable',
        reason:
          'Add DEEPSEEK_API_KEY in workspace environment settings, or in the environment that starts Moi'
      }
}

// Provider credentials and aliases are scoped to the child process. Never mutate
// process.env: ordinary Claude sessions must retain their own provider settings.
export function deepseekEnvironment(
  env: Record<string, string | undefined>
): Record<string, string | undefined> {
  if (deepseekReadiness(env).status !== 'available')
    throw new Error('DeepSeek requires DEEPSEEK_API_KEY')
  return {
    ...env,
    ANTHROPIC_BASE_URL: 'https://api.deepseek.com/anthropic',
    ANTHROPIC_AUTH_TOKEN: env.DEEPSEEK_API_KEY,
    ANTHROPIC_API_KEY: undefined,
    CLAUDE_CODE_OAUTH_TOKEN: undefined,
    CLAUDE_CODE_USE_BEDROCK: undefined,
    CLAUDE_CODE_USE_VERTEX: undefined,
    CLAUDE_CODE_USE_FOUNDRY: undefined,
    ANTHROPIC_MODEL: DEEPSEEK_DEFAULT_MODEL,
    ANTHROPIC_DEFAULT_OPUS_MODEL: 'deepseek-v4-pro',
    ANTHROPIC_DEFAULT_SONNET_MODEL: DEEPSEEK_DEFAULT_MODEL,
    ANTHROPIC_DEFAULT_HAIKU_MODEL: 'deepseek-flash',
    CLAUDE_CODE_SUBAGENT_MODEL: 'deepseek-flash',
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
    CLAUDE_CODE_AUTO_COMPACT_WINDOW: '786432'
  }
}
