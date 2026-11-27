# Plugins landing page

[简体中文](README.zh.md)

Choose which tab opens when you enter **Plugins** from the sidebar.
In the **Plugins landing page** bundle's details, select **Default tab**.
The menu includes **Installed** and any tabs currently provided by other enabled plugins.

The setting is saved in the current browser.
If the selected tab is unavailable, the sidebar opens **Installed** until that tab returns.
Manual tab changes and links to plugin details are unaffected.

Build the source checkout with `pnpm install`, then select this directory from **Plugins → Add plugin**.
The sidebar integration was designed for DeepSeek Harness 0.2.2-rc.5.
Other versions may open the stock page if its UI changes.
The plugin switches the tab after the native panel opens, so the previous tab may appear briefly.

[Project documentation](docs/README.md)
