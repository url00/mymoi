import type { WorkspaceState } from '@/lib/types'
import { expect, takeSnapshot } from '@uiverify/bun'

import { API, HARNESSES, suite, WORKSPACE } from './fixtures'

const { describe, test } = suite(import.meta.path)
const WORKSPACE_PAGE = `/#/workspace/${WORKSPACE}`

describe('Chat', () => {
  // The conversation from the chat playground (chat-states-fixtures.ts) holds
  // every message, tool and notice state; a tall window shows all of it.
  test(
    'every message and tool state',
    async page => {
      await page.goto(WORKSPACE_PAGE)
      await expect(page.getByRole('button', { name: 'Allow once' })).toBeVisible()
      await expect(page.getByText('On it — three in flight:')).toBeVisible()
    },
    { viewports: { '': { width: 1280, height: 4400 } } }
  )

  test(
    'new chat',
    async page => {
      await page.goto(WORKSPACE_PAGE)
      await expect(
        page.getByText('Chat with your agent, create widgets and views', { exact: false })
      ).toBeVisible()
      await expect(page.getByPlaceholder('Do anything')).toBeVisible()
    },
    {
      api: {
        [`/api/workspaces/${WORKSPACE}/state`]: {
          revision: 1,
          selected: {},
          sessions: {},
          pendingViews: {}
        },
        [`/api/workspaces/${WORKSPACE}/sessions`]: []
      }
    }
  )

  test('message typed', async page => {
    await page.goto(WORKSPACE_PAGE)
    await page.getByPlaceholder('Do anything').fill('Add a revenue widget for this week')
    await expect(page.getByRole('button', { name: 'Send message' })).not.toBeDisabled()
  })

  test('model picker', async page => {
    await page.goto(WORKSPACE_PAGE)
    await page.getByRole('button', { name: 'Model: Opus' }).click()
    await expect(page.getByRole('menuitemradio', { name: 'Fable' })).toBeVisible()
  })

  test(
    'new chat model defaults persist without a layout write',
    async page => {
      const state: WorkspaceState = {
        revision: 1,
        openTabs: [],
        selected: {},
        sessions: {},
        pendingViews: {},
        chatDefaults: { model: 'sonnet' }
      }
      let settingsWrites = 0
      let layoutWrites = 0
      await page.route(`**/api/workspaces/${WORKSPACE}/state`, route =>
        route.fulfill({ json: state })
      )
      await page.route(`**/api/workspaces/${WORKSPACE}/state/chat-defaults`, async route => {
        expect(route.request().method()).toBe('PATCH')
        settingsWrites++
        state.chatDefaults = { model: 'fable' }
        state.revision++
        return route.fulfill({ json: state })
      })
      await page.route(`**/api/workspaces/${WORKSPACE}`, route => {
        if (route.request().method() === 'PUT') layoutWrites++
        return route.fallback()
      })
      await page.goto(WORKSPACE_PAGE)
      await page.getByRole('button', { name: 'Model: Sonnet' }).click()
      await page.getByRole('menuitemradio', { name: 'Fable' }).click()
      await expect(page.getByRole('button', { name: 'Model: Fable' })).toBeVisible()
      expect(settingsWrites).toBe(1)
      expect(layoutWrites).toBe(0)
      await page.goto(WORKSPACE_PAGE)
      await expect(page.getByRole('button', { name: 'Model: Fable' })).toBeVisible()
    },
    { api: { [`/api/workspaces/${WORKSPACE}/sessions`]: [] } }
  )

  test('effort picker', async page => {
    await page.goto(WORKSPACE_PAGE)
    await page.getByRole('button', { name: 'Effort: High' }).click()
    await expect(page.getByRole('slider', { name: 'Reasoning effort' })).toBeVisible()
  })

  test(
    'agent signed out',
    async page => {
      await page.goto(WORKSPACE_PAGE)
      await expect(page.getByText('Set up Claude')).toBeVisible()
    },
    {
      api: {
        '/api/harnesses/status': {
          ...HARNESSES,
          'claude-code': {
            availability: { status: 'login-required', reason: 'Claude is signed out' }
          }
        },
        [`/api/workspaces/${WORKSPACE}/harness`]: {
          harness: 'claude-code',
          availability: { status: 'login-required', reason: 'Claude is signed out' },
          models: []
        }
      }
    }
  )
})

test(
  'chat placement and the open popup survive reload',
  async page => {
    await page.goto(WORKSPACE_PAGE)
    await page.getByRole('button', { name: 'Minimize chat', exact: true }).click()
    await page.goto('/')
    await page.goto(`/?reopen=popup#/workspace/${WORKSPACE}`)
    await expect(page.getByRole('button', { name: 'Dock chat', exact: true })).toBeVisible()
    await takeSnapshot('saved popup')
    await page.getByRole('button', { name: 'Dock chat', exact: true }).click()
    await page.goto('/')
    await page.goto(`/?reopen=1#/workspace/${WORKSPACE}`)
    await expect(page.getByRole('button', { name: 'Minimize chat', exact: true })).toBeVisible()
    await takeSnapshot('saved docked chat')
    await page.getByRole('button', { name: 'Collapse chat', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Agent', exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Dock chat', exact: true })).not.toBeVisible()
  },
  { viewports: { '': { width: 1280, height: 900 } } }
)

test(
  'DeepSeek is selectable from the chat box',
  async page => {
    await page.addInitScript(() =>
      sessionStorage.setItem(
        'moi:workspace-session',
        JSON.stringify({ state: { workspaces: { northwind: { chatOpen: true } } }, version: 0 })
      )
    )
    let chosen = ''
    await page.route(`**/api/workspaces/${WORKSPACE}/harness`, async route => {
      if (route.request().method() === 'PATCH') {
        chosen = 'deepseek'
        return route.fulfill({ json: { id: WORKSPACE, harness: chosen } })
      }
      return route.fulfill({
        json:
          chosen === 'deepseek'
            ? {
                harness: 'deepseek',
                supportsStreaming: true,
                supportsArchiving: true,
                availability: { status: 'available' },
                models: [
                  { value: 'deepseek-flash[1m]', displayName: 'DeepSeek Flash' },
                  { value: 'deepseek-v4-pro', displayName: 'DeepSeek V4 Pro' }
                ]
              }
            : API[`/api/workspaces/${WORKSPACE}/harness`]
      })
    })
    await page.goto(WORKSPACE_PAGE)
    await page.getByRole('button', { name: 'Workspace agent: Claude', exact: true }).click()
    await expect(page.getByRole('menuitemradio', { name: 'DeepSeek', exact: true })).toBeVisible()
    await takeSnapshot('chat agent choices')
    await page.getByRole('menuitemradio', { name: 'DeepSeek', exact: true }).click()
    await expect(
      page.getByRole('button', { name: 'Model: DeepSeek Flash', exact: true })
    ).toBeVisible()
    expect(chosen).toBe('deepseek')
    await page.getByRole('button', { name: 'Model: DeepSeek Flash', exact: true }).click()
    await expect(
      page.getByRole('menuitemradio', { name: 'DeepSeek V4 Pro', exact: true })
    ).toBeVisible()
    await takeSnapshot('DeepSeek chat models')
  },
  { viewports: { desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 844 } } }
)
