# 插件页入口管理

[English](README.md)

从侧栏打开「插件」，在「已安装」中进入「插件页入口管理」详情，选择「默认页签」。
下拉菜单列出「已安装」及当前启用的插件提供的页签，例如「搜索」。

设置保存在当前浏览器。所选页签不可用时，侧栏入口回到「已安装」，页签恢复后继续使用原设置。
手动切换页签和通过其他入口打开插件详情不受影响。

在源码目录运行 `pnpm install`，再从「插件 → 添加插件」选择该目录。
侧栏对接以 DeepSeek Harness 0.2.2-rc.5 为准。宿主界面改版后可能恢复原行为。
插件在原生页面打开后切换页签，因此可能短暂显示上一次的页签。

## 实拍截图

「默认页签」选为「搜索」。下次从侧栏打开「插件」时会进入该页签。

<picture> <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/main-dark.png"> <img
width="798" alt="默认页签设为搜索" src="docs/assets/screenshots/main-light.png"> </picture>

[项目文档](docs/README.md)
