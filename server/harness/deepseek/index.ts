// DeepSeek's officially supported Anthropic-compatible transport uses Claude
// Code for tools and durable history, with a separate provider configuration.
import type { Harness } from '../types'
import { sendCCMessage, getCCActiveSessions } from '../claude-code/session'
import { runClaudeAction } from '../claude-code/run-action'
import { pathHarnessAvailability } from '../executable'
import { resolveWorkspaceEnv } from '../../workspaces/env'
import { materializeAttachmentPaths } from '../../sessions/attachment-message'
import {
  DEEPSEEK_DEFAULT_MODEL,
  deepseekEnvironment,
  deepseekModels,
  deepseekReadiness
} from './config'

export function createDeepseekHarness(claudeCodeHarness: Harness): Harness {
  return {
    ...claudeCodeHarness,
    id: 'deepseek',
    capabilities: { ...claudeCodeHarness.capabilities, imagesInline: 'path-note' },
    activeSessions: () => getCCActiveSessions('deepseek'),
    listWorkspaceSuggestions: undefined,
    mcpStatus: undefined,
    statusLines: undefined,
    startLogin: undefined,
    listModels: async () => deepseekModels,
    availability: async ws => {
      const runtime = await pathHarnessAvailability('deepseek')
      if (runtime.status !== 'available' || !ws) return runtime
      return deepseekReadiness({ ...process.env, ...(await resolveWorkspaceEnv(ws.path)) })
    },
    authStatus: async () => deepseekReadiness(process.env),
    sendMessage: async input => {
      await materializeAttachmentPaths(input.workspaceId, input.attachments)
      return sendCCMessage(
        { ...input, model: input.model ?? DEEPSEEK_DEFAULT_MODEL, speedMode: undefined },
        {
          environment: deepseekEnvironment,
          inlineImages: false
        }
      )
    },
    runAction: input =>
      runClaudeAction(input, {
        environment: deepseekEnvironment,
        model: DEEPSEEK_DEFAULT_MODEL
      })
  }
}
