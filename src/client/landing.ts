/** Sidebar adapter for DSH 0.3.0-rc.4. */
export const INSTALLED = 'installed'
export const UNIVERSE = 'dsh-atlas-universe'
const STORAGE_KEY = '@miorin/dsh-plugin-entry/default-tab'

/** Only an unset preference follows the available tabs. Never persist the inferred default. */
export function readPreference(storage: () => Storage): string | null {
  try {
    return storage().getItem(STORAGE_KEY) || null
  } catch {
    return INSTALLED
  }
}

export function savePreference(storage: () => Storage, id: string): boolean {
  try {
    storage().setItem(STORAGE_KEY, id)
    return true
  } catch {
    return false
  }
}

interface LandingOptions {
  pluginLabel(): string
  navigationLabel(): string
  targetTab(): string | null
}

/** Only accept the native sidebar launcher's inactive → active click. */
export function listenForLanding(win: Window, options: LandingOptions): () => void {
  let frame: number | undefined
  const cancel = () => {
    if (frame !== undefined) win.cancelAnimationFrame(frame)
    frame = undefined
  }
  const onClick = (event: MouseEvent) => {
    if (!event.isTrusted) return
    cancel()
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const target = event.target as Element | null
    const button = target?.closest?.('button[aria-label]')
    if (button == null || button.getAttribute('aria-label') !== options.pluginLabel()
      || button.closest('nav[aria-label]')?.getAttribute('aria-label') !== options.navigationLabel()
      || button.getAttribute('aria-current') === 'page') return

    // SidebarRoot's PanelRow commits the panel change through its own click handler.
    // PluginManagerPage supplies the tablist and `<useId>-<tab id>` button IDs.
    // Give the normal render two frames, then drop the intent, even on a changed DOM.
    const apply = (retry: boolean) => {
      frame = undefined
      if (event.defaultPrevented || !button.isConnected) return
      const panel = win.document.querySelector('[data-plugin-panel]')
      if (button.getAttribute('aria-current') !== 'page' || panel == null) {
        if (retry) frame = win.requestAnimationFrame(() => apply(false))
        return
      }
      const tablist = panel.querySelector('[data-plugin-header-part="tabs"] [role="tablist"]')
      if (tablist == null) {
        // Details and single-tab lists have no tablist. A late list render gets one more frame.
        if (retry) frame = win.requestAnimationFrame(() => apply(false))
        return
      }
      const tabs = [...tablist.querySelectorAll<HTMLButtonElement>('button[role="tab"]')]
      const installed = tabs[0]
      if (installed === undefined || !installed.id.endsWith(`-${INSTALLED}`)) return
      const prefix = installed.id.slice(0, -INSTALLED.length)
      const targetId = prefix + (options.targetTab() ?? UNIVERSE)
      const desired = tabs.find(tab => tab.id === targetId && !tab.disabled) ?? installed
      if (!desired.disabled && desired.getAttribute('aria-selected') === 'false') desired.click()
    }
    frame = win.requestAnimationFrame(() => apply(true))
  }
  win.document.addEventListener('click', onClick, true)
  return () => {
    cancel()
    win.document.removeEventListener('click', onClick, true)
  }
}
