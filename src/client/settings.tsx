import { useId, useState, useSyncExternalStore } from 'react'
import type { LocaleRuntime } from '@deepseek-ai/dsh-client-locale/client'
import type { PluginConfigViewProps } from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import type { SlotRegistry } from '@deepseek-ai/dsh-client-ui-renderer/client'
import { INSTALLED, readPreference, savePreference } from './landing.js'
import type { LABELS } from './labels.js'

type Labels = (key: keyof typeof LABELS.en) => string

const css = `
.dsh-entry-settings { container-type: inline-size; min-width: 0; }
.dsh-entry-settings-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 12px; padding: 12px 0; }
.dsh-entry-settings-name { font-size: 14px; line-height: 20px; font-weight: 500; }
.dsh-entry-settings-help { margin: 2px 0 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; overflow-wrap: anywhere; }
.dsh-entry-settings-select { max-width: 100%; min-height: 32px; padding: 0 6px; border: 1px solid var(--dsw-alias-border-l3); border-radius: 6px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; }
.dsh-entry-settings-select:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
.dsh-entry-settings-error { color: var(--dsw-alias-state-error-primary); }
@container (max-width: 440px) { .dsh-entry-settings-row { flex-direction: column; align-items: flex-start; } }
@media (pointer: coarse) { .dsh-entry-settings-select { font-size: 16px; } }
`

export function makeSettings(locale: LocaleRuntime, slots: SlotRegistry, t: Labels, installedLabel: () => string) {
  const subscribe = (listener: () => void) => slots.subscribe('plugins.tab', listener)
  const version = () => slots.getVersion('plugins.tab')
  const subscribeLocale = (listener: () => void) => locale.subscribe(listener)
  const localeRevision = () => locale.getSnapshot().revision
  const storage = () => window.localStorage

  function DefaultTabSetting() {
    useSyncExternalStore(subscribe, version)
    useSyncExternalStore(subscribeLocale, localeRevision)
    const id = useId()
    const [preferred, setPreferred] = useState(() => readPreference(storage))
    const [saveState, setSaveState] = useState<'idle' | 'saved' | 'error'>('idle')
    const installed = installedLabel()
    const tabs = slots.entries('plugins.tab').flatMap(({ options }) => {
      if (options.id === undefined || options.id === INSTALLED) return []
      const label = typeof options.label === 'function' ? options.label() : options.label
      return [{ id: options.id, label: label || options.id }]
    })
    const unavailable = preferred !== INSTALLED && !tabs.some(tab => tab.id === preferred)
    return <div className="dsh-entry-settings">
      <style>{css}</style>
      <div className="dsh-entry-settings-row">
        <div>
          <label htmlFor={id} className="dsh-entry-settings-name">{t('heading')}</label>
          <p className="dsh-entry-settings-help" id={`${id}-help`}>{t('summary')}</p>
          {unavailable && <p className="dsh-entry-settings-help" id={`${id}-unavailable`}>{t('fallback').replace('{tab}', installed)}</p>}
          {saveState === 'saved' && <p className="dsh-entry-settings-help" role="status">{t('saved')}</p>}
          {saveState === 'error' && <p className="dsh-entry-settings-help dsh-entry-settings-error" role="alert">{t('error')}</p>}
        </div>
        <select className="dsh-entry-settings-select" id={id}
          aria-describedby={`${id}-help${unavailable ? ` ${id}-unavailable` : ''}`}
          value={preferred} onChange={event => {
            const next = event.currentTarget.value
            if (next !== INSTALLED && !tabs.some(tab => tab.id === next)) return
            const success = savePreference(storage, next)
            setSaveState(success ? 'saved' : 'error')
            if (success) setPreferred(next)
          }}>
          <option value={INSTALLED}>{installed}</option>
          {tabs.map(tab => <option key={tab.id} value={tab.id}>{tab.label}</option>)}
          {unavailable && <option value={preferred} disabled>{t('unavailable')}</option>}
        </select>
      </div>
    </div>
  }

  return function Settings({ view }: PluginConfigViewProps) {
    return view === 'page' ? <DefaultTabSetting /> : null
  }
}
