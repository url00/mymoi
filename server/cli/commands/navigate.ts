import { resolveUrl } from '@/lib/navigation'
import { defineCommand } from 'citty'
import { resolve } from 'path'
import { isAgentCaller } from '../../agent-caller'
import { dirArg } from '../args'
import { sendControl } from '../control'
import pc from '../pc'

export const navigate = defineCommand({
  meta: {
    name: 'navigate',
    description: 'Navigate the last active browser, or return a link when called by an agent'
  },
  args: {
    href: {
      type: 'positional',
      required: true,
      description: 'Workspace address, e.g. moi:/views/events?eventId=123'
    },
    dir: dirArg
  },
  run({ args }) {
    let href: string
    try {
      href = resolveUrl(args.href)
      if (!href.startsWith('moi:/') || href.startsWith('moi:/files/'))
        throw new Error('Navigation needs a workspace page address')
    } catch (error) {
      console.error(error instanceof Error ? error.message : 'Invalid workspace address')
      process.exit(1)
    }
    // Focus may have moved to unrelated work since the agent's prompt began.
    if (isAgentCaller()) {
      console.log(href)
      return
    }
    const path = resolve(args.dir)
    return sendControl(path, { type: 'navigate', path, href }, res => {
      console.log('\n' + pc.green('✓') + ' Navigated to ' + pc.bold(String(res.href)) + '\n')
    })
  }
})
