import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  assertEightLocaleParity,
  createMemoryStorage,
  createTestContext,
  loadClientBundle,
} from '@miorin/dsh-plugin-test-kit'
import { readPreference, savePreference } from '../src/client/landing.ts'

const { plugin } = loadClientBundle(new URL('../client.js', import.meta.url), {
  expectedId: '@miorin/dsh-plugin-entry',
})

function fixture() {
  const localStorage = createMemoryStorage()
  const queue = new Map<number, () => void>()
  let nextFrame = 0
  let listener: ((e: object) => void) | undefined
  let active = false
  let open = false
  let detail = false
  let localAvailable = true
  let universeAvailable = true
  let selected = 'installed'
  const clicked: string[] = []
  const tab = (name: string) => ({
    id: `:r0:-${name}`, disabled: false,
    getAttribute: () => String(name === selected),
    click: () => { clicked.push(name); selected = name },
  })
  const panel = { querySelector: () => detail ? null : {
    querySelectorAll: () => [tab('installed'), ...(localAvailable ? [tab('local')] : []),
      ...(universeAvailable ? [tab('dsh-atlas-universe')] : []), tab('discover')],
  } }
  const win = {
    localStorage,
    requestAnimationFrame(fn: () => void) { queue.set(++nextFrame, fn); return nextFrame },
    cancelAnimationFrame: (id: number) => queue.delete(id),
    document: {
      addEventListener(type: string, fn: typeof listener, capture: boolean) {
        assert.equal(type, 'click'); assert.equal(capture, true); listener = fn
      },
      removeEventListener(type: string, fn: typeof listener, capture: boolean) {
        assert.equal(type, 'click'); assert.equal(capture, true); assert.equal(listener, fn); listener = undefined
      },
      querySelector: () => open ? panel : null,
    },
  }
  const ctx = createTestContext({ activeLocale: 'en' })
  const releaseHostLocales = [
    ctx.locale.register('pluginManager', { en: { panel: 'Plugins', installedTab: 'Installed' } }),
    ctx.locale.register('sidebar', { en: { 'panels.label': 'Panels' } }),
  ]
  const prevWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  Object.defineProperty(globalThis, 'window', { value: win, configurable: true, writable: true })
  plugin.apply(ctx)
  assertEightLocaleParity(ctx.locale.getNamespace('dsh-plugin-entry'))
  return {
    clicked, ctx, localStorage,
    click({ label = 'Plugins', navigation = 'Panels', trusted = true } = {}) {
      const button = {
        isConnected: true,
        closest: () => ({ getAttribute: () => navigation }),
        getAttribute: (name: string) => name === 'aria-label' ? label : active ? 'page' : null,
      }
      listener?.({ isTrusted: trusted, button: 0, target: { closest: () => button } })
    },
    frame() {
      const callbacks = [...queue.values()]
      queue.clear()
      for (const fn of callbacks) fn()
    },
    open({ asDetail = false, current = 'installed', hasLocal = true, hasUniverse = true } = {}) {
      active = true; open = true; detail = asDetail; selected = current; localAvailable = hasLocal
      universeAvailable = hasUniverse
    },
    dispose() {
      ctx.disposeSync()
      if (prevWindow !== undefined) Object.defineProperty(globalThis, 'window', prevWindow)
      else Reflect.deleteProperty(globalThis, 'window')
    },
    assertClean() {
      for (const release of releaseHostLocales) release()
      ctx.assertClean()
    },
    get listening() { return listener !== undefined },
  }
}

test('launch selects the configured tab after the native panel opens', () => {
  const app = fixture()
  assert.ok(savePreference(() => app.localStorage, 'local'))
  app.click()
  app.frame()
  assert.deepEqual(app.clicked, [])
  app.open()
  app.frame()
  assert.deepEqual(app.clicked, ['local'])
})

test('tab strip may mount one frame after the panel', () => {
  const app = fixture()
  savePreference(() => app.localStorage, 'local')
  app.click()
  app.open({ asDetail: true })
  app.frame()
  app.open()
  app.frame()
  assert.deepEqual(app.clicked, ['local'])
})

test('missing tab falls back to Installed without rewriting the preference', () => {
  const app = fixture()
  savePreference(() => app.localStorage, 'local')
  app.click()
  app.open({ current: 'discover', hasLocal: false })
  app.frame()
  assert.deepEqual(app.clicked, ['installed'])
  assert.equal(readPreference(() => app.localStorage), 'local')
})

test('no saved choice follows Universe availability without writing a preference', () => {
  for (const hasUniverse of [true, false]) {
    const app = fixture()
    app.click()
    app.open({ current: 'discover', hasUniverse })
    app.frame()
    assert.deepEqual(app.clicked, [hasUniverse ? 'dsh-atlas-universe' : 'installed'])
    assert.equal(readPreference(() => app.localStorage), null)
  }
})

test('explicit Installed wins over an available Universe on reentry', () => {
  const app = fixture()
  savePreference(() => app.localStorage, 'installed')
  app.click()
  app.open({ current: 'discover' })
  app.frame()
  assert.deepEqual(app.clicked, ['installed'])
  assert.equal(readPreference(() => app.localStorage), 'installed')
})

test('disabled Universe falls back to Installed and retains an explicit Universe choice', () => {
  const app = fixture()
  savePreference(() => app.localStorage, 'dsh-atlas-universe')
  app.click()
  app.open({ current: 'local', hasUniverse: false })
  app.frame()
  assert.deepEqual(app.clicked, ['installed'])
  assert.equal(readPreference(() => app.localStorage), 'dsh-atlas-universe')
})

test('other entry points, fake clicks, and clicks while already active do not redirect', () => {
  for (const input of [{ label: 'Other' }, { navigation: 'Other' }, { trusted: false }]) {
    const app = fixture()
    savePreference(() => app.localStorage, 'local')
    app.click(input)
    app.open()
    app.frame()
    app.click()
    app.frame()
    assert.deepEqual(app.clicked, [])
  }
})

test('does not switch a details view or override a later manual click', () => {
  for (const mode of ['detail', 'click']) {
    const app = fixture()
    savePreference(() => app.localStorage, 'local')
    app.click()
    app.open({ asDetail: mode === 'detail' })
    if (mode === 'click') app.click({ label: 'Other' })
    app.frame()
    assert.deepEqual(app.clicked, [])
  }
})

test('unload removes the settings and launcher and cancels pending navigation', () => {
  const app = fixture()
  savePreference(() => app.localStorage, 'local')
  assert.equal(app.ctx.locale.hasNamespace('dsh-plugin-entry'), true)
  assert.equal(app.ctx.slots.require('plugins.bundle.config').options.key, '@miorin/dsh-plugin-entry')
  app.click()
  app.dispose()
  app.open()
  app.frame()
  assert.deepEqual(app.clicked, [])
  assert.equal(app.ctx.locale.hasNamespace('dsh-plugin-entry'), false)
  assert.equal(app.ctx.slots.size, 0)
  app.assertClean()
  assert.equal(app.listening, false)
})

test('blocked browser storage does not pretend a preference was saved', () => {
  const blocked = createMemoryStorage()
  blocked.setBlocked(true)
  assert.equal(savePreference(() => blocked, 'local'), false)
  assert.equal(readPreference(() => blocked), 'installed')
})
