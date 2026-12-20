import { addSiblingPlugin, animationsSettled, byText, clickControl, openPackage, openPlugins, pluginTab, pluginsPanel, q, revealTarget, type Pilot } from '@miorin/dsh-plugin-shots'

const name = '@miorin/dsh-plugin-entry'
const setting = q('.dsh-entry-settings')
const trigger = q('[data-dsh-plugin-entry-trigger]')
const local = 'dsh-local-plugin-reload'
const localTab = pluginTab(local)

const pilot: Pilot = {
  async seed(fixture) { await addSiblingPlugin(fixture, 'dsh-local-plugin-reload') },
  scenes: [{
    id: 'main',
    async capture(page) {
      await openPackage(page, name)
      await page.waitFor(`(${trigger})?.dataset.value === 'installed'`)
      await revealTarget(page, trigger)
      await clickControl(page, trigger, 'default tab menu')
      await page.waitFor(animationsSettled('document.querySelector(\'[role="menu"]\')?.parentElement ?? null'))
      const localItem = byText('本地', '[role="menuitem"]')
      await clickControl(page, localItem, 'select local plugins tab')
      await page.waitFor(`(${trigger})?.dataset.value === '${local}' && (${setting})?.querySelector('[role="status"]')?.innerText === '已保存'`)
      await clickControl(page, q('[data-plugin-detail] button[aria-label="返回插件"]'), 'return to plugin list')
      await page.waitFor(`Boolean(${pluginTab('installed')})`)
      if (await page.eval(`(${pluginTab('installed')})?.getAttribute('aria-selected') !== 'true'`)) {
        await clickControl(page, pluginTab('installed'), 'Installed plugins tab')
      }
      await clickControl(page, q('button[aria-label="新建会话"]'), 'conversation sidebar entry')
      await page.waitFor(`!(${pluginsPanel})`)
      await openPlugins(page)
      const landing = await page.waitFor(`(() => {
        const tab = (${localTab});
        return tab?.getAttribute('aria-selected') === 'true' && document.querySelector('.dsh-local-list')
          && { label: tab.innerText.trim(), selected: tab.getAttribute('aria-selected') };
      })()`)
      await clickControl(page, pluginTab('installed'), 'Installed plugins tab')
      await openPackage(page, name)
      const preference = await page.waitFor(`(() => {
        const button = (${trigger});
        if (button?.dataset.value !== '${local}') return false;
        const label = (${setting})?.querySelector('.knobs-title')?.innerText.trim();
        return { label, selected: button.innerText.trim() };
      })()`)
      await revealTarget(page, setting)
      return { finder: setting, padding: 18, isolate: true, witness: { preference, landing } }
    },
  }],
}
export default pilot
