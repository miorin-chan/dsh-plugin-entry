import { useId, useState, useSyncExternalStore } from 'react'
import type { LocaleRuntime } from '@deepseek-ai/dsh-client-locale/client'
import type { PluginConfigViewProps } from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import type { SlotRegistry } from '@deepseek-ai/dsh-client-ui-renderer/client'
import { KnobRow, KnobsPanel, type KnobFeedback } from '@miorin/dsh-plugin-knobs-ui'
import { INSTALLED, readPreference, savePreference } from './landing.js'
import type { LABELS } from './labels.js'

type Labels = (key: keyof typeof LABELS.en) => string

const SCOPE = '@miorin/dsh-plugin-entry'

// The native primitives have no select; this one matches the 32 px outline controls of the style guide.
const css = `
.dsh-entry-settings-select { max-width: 100%; min-height: 32px; padding: 0 6px; border: 1px solid var(--dsw-alias-border-l3); border-radius: 6px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; }
.dsh-entry-settings-select:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 2px; }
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
    const feedbackId = `${id}-status`
    const feedback: KnobFeedback | undefined = saveState === 'error'
      ? { id: feedbackId, text: t('error'), tone: 'alert' }
      : saveState === 'saved'
        ? { id: feedbackId, text: t('saved') }
        : unavailable
          ? { id: feedbackId, text: t('fallback').replace('{tab}', installed) }
          : undefined
    return <KnobsPanel scope={SCOPE} className="dsh-entry-settings">
      <style>{css}</style>
      <KnobRow
        title={t('heading')}
        titleFor={id}
        description={t('summary')}
        descriptionId={`${id}-help`}
        feedback={feedback}
        control={<select className="dsh-entry-settings-select" id={id}
          aria-describedby={`${id}-help${feedback === undefined ? '' : ` ${feedbackId}`}`}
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
        </select>}
      />
    </KnobsPanel>
  }

  return function Settings({ view }: PluginConfigViewProps) {
    return view === 'page' ? <DefaultTabSetting /> : null
  }
}
