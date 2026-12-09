import { expect, test } from 'claude-code/testing'

import { standDown } from './standdown'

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
