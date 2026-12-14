/** Inside an InOut tab that has InOut's own decisions plugin, this mod does nothing (decision 314). */
const INOUT_PLUGIN = '.local/share/inout/plugins/decisions'

let stoodDown = false

/** True when `INOUT_TAB_ID` is set and InOut's decisions plugin folder exists under `HOME`. */
export async function standDown($: any): Promise<boolean> {
  const tab = await $.env.get('INOUT_TAB_ID').catch(() => undefined)
  if (!tab) {
    return false
  }
  const home = await $.env.get('HOME').catch(() => undefined)
  if (!home) {
    return false
  }

  return Boolean(await $.fs.exists(`${home}/${INOUT_PLUGIN}`).catch(() => false))
}

/** Set once, first thing in `session.start`; it lives here so it survives `/clear`, which fires no `session.start`. */
export function setStoodDown(value: boolean): void {
  stoodDown = value
}

export function isStoodDown(): boolean {
  return stoodDown
}

const OWN = 'mcp__decisions__decisions_'
const INOUT = 'mcp__inout__decisions_'

/** The tools this mod registers. Written out here so this file needs nothing from the rest of the mod. */
export const OWN_TOOLS: readonly string[] = ['add', 'list', 'update', 'answer', 'session', 'search', 'get', 'related'].map(name => OWN + name)

/** InOut's decisions tools with the same name as one of this mod's; InOut has no search or related. */
const MATCHED = new Set(['add', 'list', 'update', 'answer', 'session', 'get'])

/**
 * The tool list with this mod's tools taken out, when InOut's decisions tools are there to use instead.
 * Without them (the session started before InOut's update) they stay, so a call gets the answer from `redirect`.
 */
export function hideOwnTools<T extends { name: string }>(tools: readonly T[]): T[] {
  if (!tools.some(t => t.name.startsWith(INOUT))) {
    return [...tools]
  }

  return tools.filter(t => !OWN_TOOLS.includes(t.name))
}

/**
 * The answer to a call of one of this mod's tools in a tab where it stands down. The tools stay registered from a version
 * that ran before a hot reload (there is no way to take a registration back), and a call no hook answers fails.
 */
export function redirect(tool: string): { deny: string } {
  const name = tool.slice(OWN.length)
  const restart = "If it isn't in your tool list, this Claude session started before InOut's update: ask the person to restart it."
  if (MATCHED.has(name)) {
    return { deny: `This tab uses InOut's decisions tools, so decisions_${name} is switched off here. Call ${INOUT}${name} instead. ${restart}` }
  }

  return {
    deny:
      `This tab uses InOut's decisions tools, so decisions_${name} is switched off here, and InOut has no tool of that name. ` +
      `Use InOut's own (${INOUT}list and ${INOUT}get to look decisions up) or carry on without it. ` +
      "If they aren't in your tool list, this Claude session started before InOut's update: ask the person to restart it.",
  }
}
