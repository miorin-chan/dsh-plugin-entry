# Plugins landing page

[简体中文](README.zh.md)

Opening **Plugins** from the sidebar takes you to **Universe** when available, or **Installed** otherwise.
To pick a different tab, open **Installed → Plugins landing page** and choose **Default tab**.
The menu includes **Installed** and any tabs currently provided by other enabled plugins.

Your choice is saved in this browser and takes priority, even if you choose **Installed**.
If the selected tab is unavailable, the sidebar opens **Installed** until that tab returns.
Manual tab changes and links to plugin details are unaffected.

Build the source checkout with `pnpm install`, then select this directory from **Plugins → Add plugin**.
The sidebar integration was verified with DeepSeek Harness 0.3.0-rc.4.
Other versions may open the stock page if its UI changes.
The plugin switches the tab after the native panel opens, so the previous tab may appear briefly.

## Screenshots

The **Default tab** setting shows **Universe** before you make a choice.
The screenshots show the Chinese UI.

<picture> <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/main-dark.png"> <img
width="798" alt="Universe as the default tab" src="docs/assets/screenshots/main-light.png"> </picture>

[Project documentation](docs/README.md)
