# 插件页入口管理

[English](README.md)

从侧栏打开「插件」时，默认进入「万物」。万物未安装或已停用时，打开「已安装」。
要指定其他入口，在「已安装」中进入「插件页入口管理」详情，选择「默认页签」。

当前浏览器会记住你的选择。即使选的是「已安装」，启用万物后也会继续打开它。
所选页签不可用时，侧栏入口回到「已安装」，页签恢复后继续使用原设置。
手动切换页签和通过其他入口打开插件详情不受影响。

在源码目录运行 `pnpm install`，再从「插件 → 添加插件」选择该目录。
已在 DeepSeek Harness 0.3.0-rc.4 验证。宿主界面改版后可能恢复原行为。
插件在原生页面打开后切换页签，因此可能短暂显示上一次的页签。

## 实拍截图

启用万物且还未选择入口时，「默认页签」显示「万物」。

<picture> <source media="(prefers-color-scheme: dark)" srcset="docs/assets/screenshots/main-dark.png"> <img
width="798" alt="默认页签为万物" src="docs/assets/screenshots/main-light.png"> </picture>

[项目文档](docs/README.md)
