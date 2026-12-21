import { useId, useState, useSyncExternalStore } from 'react'
import type { LocaleRuntime } from '@deepseek-ai/dsh-client-locale/client'
import type { PluginConfigViewProps } from '@deepseek-ai/dsh-client-ui-plugin-manager/client'
import { Button, IconChevronDownOutlineRegular, Menu } from '@deepseek-ai/dsh-client-ui-primitives'
import type { SlotRegistry } from '@deepseek-ai/dsh-client-ui-renderer/client'
import { KnobRow, KnobsPanel, type KnobFeedback } from '@miorin/dsh-plugin-knobs-ui'
import { INSTALLED, UNIVERSE, readPreference, savePreference } from './landing.js'
import type { LABELS } from './labels.js'

type Labels = (key: keyof typeof LABELS.en) => string

const SCOPE = '@miorin/dsh-plugin-entry'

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
    const [saved, setSaved] = useState(() => readPreference(storage))
    const [saveState, setSaveState] = useState<'idle' | 'saved' | 'error'>('idle')
    const [open, setOpen] = useState(false)
    const installed = installedLabel()
    const tabs = slots.entries('plugins.tab').flatMap(({ options }) => {
      if (options.id === undefined || options.id === INSTALLED) return []
      const label = typeof options.label === 'function' ? options.label() : options.label
      return [{ id: options.id, label: label || options.id }]
    })
    const preferred = saved ?? (tabs.some(tab => tab.id === UNIVERSE) ? UNIVERSE : INSTALLED)
    const selectedTab = tabs.find(tab => tab.id === preferred)
    const unavailable = preferred !== INSTALLED && selectedTab === undefined
    const currentLabel = preferred === INSTALLED
      ? installed
      : selectedTab?.label ?? t('unavailable')
    const feedbackId = `${id}-status`
    const feedback: KnobFeedback | undefined = saveState === 'error'
      ? { id: feedbackId, text: t('error'), tone: 'alert' }
      : unavailable
        ? { id: feedbackId, text: t('fallback').replace('{tab}', installed) }
        : saveState === 'saved'
          ? { id: feedbackId, text: t('saved') }
          : undefined
    const items = [
      { id: INSTALLED, label: installed },
      ...tabs.map(tab => ({ id: tab.id, label: tab.label })),
      ...(unavailable ? [{ id: preferred, label: t('unavailable'), disabled: true }] : []),
    ]
    return <KnobsPanel scope={SCOPE} className="dsh-entry-settings">
      <KnobRow
        title={t('heading')}
        titleFor={id}
        description={t('summary')}
        descriptionId={`${id}-help`}
        feedback={feedback}
        control={
          <Menu
            open={open}
            onClose={() => { setOpen(false) }}
            portal
            align="end"
            autoFocus
            selectedId={preferred}
            items={items}
            onSelect={next => {
              setOpen(false)
              if (next !== INSTALLED && !tabs.some(tab => tab.id === next)) return
              const success = savePreference(storage, next)
              setSaveState(success ? 'saved' : 'error')
              if (success) setSaved(next)
            }}
            anchor={
              <Button
                id={id}
                variant="outline"
                size="sm"
                className="dsh-entry-settings-trigger"
                data-dsh-plugin-entry-trigger=""
                data-value={preferred}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-describedby={`${id}-help${feedback === undefined ? '' : ` ${feedbackId}`}`}
                onClick={() => { setOpen(value => !value) }}
              >
                <span>{currentLabel}</span>
                <IconChevronDownOutlineRegular size={12} aria-hidden="true" />
              </Button>
            }
          />
        }
      />
    </KnobsPanel>
  }

  return function Settings({ view }: PluginConfigViewProps) {
    return view === 'page' ? <DefaultTabSetting /> : null
  }
}
