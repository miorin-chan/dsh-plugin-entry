import { addSiblingPlugin, clickControl, openPackage, openPlugins, pluginTab, q, revealTarget, type Pilot } from '@miorin/dsh-plugin-shots'

const name = '@miorin/dsh-plugin-entry'
const setting = q('.dsh-entry-settings')
const trigger = q('[data-dsh-plugin-entry-trigger]')
const universe = 'dsh-atlas-universe'

const pilot: Pilot = {
  async seed(fixture) { await addSiblingPlugin(fixture, universe) },
  scenes: [{
    id: 'main',
    async capture(page) {
      await openPlugins(page)
      const landing = await page.waitFor(`(() => {
        const tab = (${pluginTab(universe)});
        return tab?.getAttribute('aria-selected') === 'true' && document.querySelector('.uv-browser')
          && { label: tab.innerText.trim(), selected: tab.getAttribute('aria-selected') };
      })()`)
      await clickControl(page, pluginTab('installed'), 'Installed plugins tab')
      await openPackage(page, name)
      const preference = await page.waitFor(`(() => {
        const button = (${trigger});
        if (button?.dataset.value !== '${universe}') return false;
        const label = (${setting})?.querySelector('.knobs-title')?.innerText.trim();
        return { label, selected: button.innerText.trim() };
      })()`)
      // The detail Markdown and its preview arrive after the setting has mounted.
      await page.waitFor(`document.querySelector('[data-plugin-detail] img[alt^="默认标签页"]')?.naturalWidth > 0`)
      await revealTarget(page, setting)
      return { finder: setting, padding: 18, isolate: true, witness: { preference, landing } }
    },
  }],
}
export default pilot
