# 项目文档

- [产品设计](../DESIGN.md)：用户问题、设置行为、回退边界与成功标准。
- [中文使用说明](../README.zh.md)涵盖安装、默认标签页和兼容性。
- [客户端入口](../src/client/index.ts)注册详情页设置和侧栏行为。
- [侧栏适配](../src/client/landing.ts)隔离 DSH 尚未公开的标签页切换。
  宿主新增默认标签页 API 后应替换此适配。
- [回归测试](../test/client.test.mts)覆盖初次进入、重新进入、缺失标签页、非侧栏导航、存储失败和停用清理。

开发约定见 [AGENTS.md](../AGENTS.md) 与 [AGENTS.local.md](../AGENTS.local.md)。
