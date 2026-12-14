import { expect, test } from 'claude-code/testing'

import { OWN_TOOLS, hideOwnTools, redirect, standDown } from './standdown'
import { ADD_TOOL, ANSWER_TOOL, LIST_TOOL, UPDATE_TOOL } from './tool'
import { GET_TOOL, RELATED_TOOL, SEARCH_TOOL } from './search'
import { SESSION_TOOL } from './session'

const FOLDER = '/home/test/.local/share/inout/plugins/decisions'

/** Just the two calls the check makes. */
function fake(env: Record<string, string>, folders: string[]): any {
  return { env: { get: async (name: string) => env[name] }, fs: { exists: async (path: string) => folders.includes(path) } }
}

test('in an InOut tab with InOut\'s decisions plugin it stands down', async () => {
  expect(await standDown(fake({ INOUT_TAB_ID: '3', HOME: '/home/test' }, [FOLDER]))).toBe(true)
})

test('without the tab id it does not stand down', async () => {
  expect(await standDown(fake({ HOME: '/home/test' }, [FOLDER]))).toBe(false)
})

test('without the plugin folder it does not stand down', async () => {
  expect(await standDown(fake({ INOUT_TAB_ID: '3', HOME: '/home/test' }, []))).toBe(false)
})

test('its own tools are the eight it registers', () => {
  expect([...OWN_TOOLS].sort()).toEqual([ADD_TOOL, LIST_TOOL, UPDATE_TOOL, ANSWER_TOOL, SESSION_TOOL, SEARCH_TOOL, GET_TOOL, RELATED_TOOL].sort())
})

const BASH = { name: 'Bash', description: 'Runs a command', mcp: false }
const INOUT_ADD = { name: 'mcp__inout__decisions_add', description: 'InOut add', mcp: true }
const OWN = OWN_TOOLS.map(name => ({ name, description: name, mcp: true }))

test('with InOut\'s decisions tools in the pool, its own tools are taken out and nothing else is', () => {
  expect(hideOwnTools([BASH, ...OWN, INOUT_ADD])).toEqual([BASH, INOUT_ADD])
})

test('without InOut\'s decisions tools in the pool, its own tools stay, so a call is told to restart', () => {
  expect(hideOwnTools([BASH, ...OWN])).toEqual([BASH, ...OWN])
})

test('a call is pointed at the InOut tool of the same name, and told to restart when Claude does not have it', () => {
  const said = redirect(ADD_TOOL).deny
  expect(said).toContain('mcp__inout__decisions_add instead')
  expect(said).toMatch(/restart/)
})

test('decisions_session is pointed at InOut\'s own decisions_session', () => {
  expect(redirect(SESSION_TOOL).deny).toContain('mcp__inout__decisions_session instead')
})

test('no redirect message has an em dash', () => {
  for (const tool of OWN_TOOLS) {
    expect(redirect(tool).deny).not.toMatch(/\u2014/)
  }
})

test('a tool InOut has no match for points at the ones it has, not at a name that does not exist', () => {
  for (const tool of [SEARCH_TOOL, RELATED_TOOL]) {
    const said = redirect(tool).deny
    expect(said).not.toContain(tool.replace('mcp__decisions__', 'mcp__inout__'))
    expect(said).toContain('mcp__inout__decisions_')
    expect(said).toMatch(/restart/)
  }
})
