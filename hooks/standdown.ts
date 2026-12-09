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
