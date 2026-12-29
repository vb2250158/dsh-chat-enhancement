# Changelog

## 0.3.90 (2026-12-29)

- 扩展兼容范围，新增 DSH 0.4.1-alpha.1、Cordis 4.3.1-alpha.1、Schemastery 3.21.1-alpha.1。
- Add DSH 0.4.1-alpha.1, Cordis 4.3.1-alpha.1, Schemastery 3.21.1-alpha.1 to the supported version ranges.

## 0.3.89 (2026-12-26)

- 兼容目标：DSH 0.4.0-rc.1。保留已有版本范围，验证待完成。
- Compatibility target: DSH 0.4.0-rc.1. Existing version ranges remain; validation is pending.

## 0.3.88 (2026-12-26)

- 安装清单增加对 DSH 0.4.0-alpha.2、Cordis 4.2.2-alpha.4、Schemastery 3.20.2-alpha.4 的支持，原有版本范围保持不变。
- The manifest adds support for DSH 0.4.0-alpha.2, Cordis 4.2.2-alpha.4, Schemastery 3.20.2-alpha.4 and retains the previous version ranges.

## 0.3.87 (2026-12-23)

- 插件安装清单新增 Cordis 4.2.2-alpha.3、Schemastery 3.20.2-alpha.3，保留原版本范围。
- The plugin manifest now accepts Cordis 4.2.2-alpha.3, Schemastery 3.20.2-alpha.3. Previous version ranges remain in the manifest.

## 0.3.86 (2026-12-23)

- 插件安装清单新增 DSH 0.4.0-alpha.1、Cordis 4.2.2-alpha.1、Schemastery 3.20.2-alpha.1、React 19.3.1，保留原版本范围。
- The plugin manifest now accepts DSH 0.4.0-alpha.1, Cordis 4.2.2-alpha.1, Schemastery 3.20.2-alpha.1, React 19.3.1. Previous version ranges remain in the manifest.
- 回归测试通过宿主构建的 UI 原语和当前会话接口验证聊天、标题、模型和恢复流程。
- Regression tests use the built Host UI primitives and current session APIs for chat, titles, model labels, and recovery.

## Unreleased development source

- Preserve isolated attachment UI experiments with public controls, focus-safe preview, synthetic browser checks and no composer registration; remove unverified illustration assets.
- Keep the language and session-reference proposals generic and explicit about current implementation status. Add six plugin-list metadata languages for both plugin entries.
- 保存未接入 composer 的附件 UI 实验、独立合成浏览器验证与脱敏设计文档；补齐两个插件入口的六种列表元数据语言，不改变当前安装 pin。


## 0.3.85 (2026-11-30)

- 会话页后台任务菜单使用 DSH 的会话任务服务，保留命令说明、运行状态、失败原因和耗时。切换会话时释放订阅。
- Use the DSH job service for the conversation header menu and match current job identifiers to recorded command descriptions. Release the roster subscription on session changes or unload.

## 0.3.84 (2026-10-30)

- 补齐客户端 `remote.session` 注入，修复空模型目录缓存下运行中及回复操作行的模型标签；保留官方折叠与共享模型选择。
- Declare the client session remote dependency for running and completed reply labels. Add real Cordis regressions for first directory creation, directory reuse, and session separation without changing model selection.

## 0.3.73 (2026-10-25)

- 兼容 rc.3 的提示词文字接口，避免在没有工具列表时读取 `tools.map`；保留执行器 schema、语言设置和旧接口上的工具说明增强。
- Preserve rc.3 prompt presentation and executor-owned schemas, with a regression for the missing legacy tools list.
- 图文集成夹具核对当前宿主的逐次图片加载标识，同时保留完整 URL、路径和选项断言。

## Unreleased

- 固定标题菜单文字夹具为 LF，Windows 检出后仍按原断言逐字核对，不改写产品输出。
- Keep the title-menu text fixture in LF so Windows checkouts retain exact output assertions.

- 更新提问图文集成夹具，提供当前生命周期、语言和消息工厂接口，覆盖单选即时发送与多选确认提交，保留图片失败回退和会话隔离检查。
- Update the rich-question integration fixture for the current lifecycle, locale and message-factory APIs; cover immediate single-choice sending and explicit multi-choice submission while retaining image fallback and session-isolation checks.
- 恢复测试结果改为原子发布，避免 SDK 读到未写完的 JSON；补齐后台任务 DOM 夹具的 Element 全局对象。
- Publish recovery fixture results atomically to prevent partial JSON reads, and provide the Element global required by the background-job DOM fixture.

## 0.3.71 (2026-10-09)

- 补回当前宿主的主会话、子会话及额度失败续跑接口，保留原身份和待处理输入。
- 区分临时失败与宿主能力缺失；保留失败项，停用无效重试，显示逐项错误与成功数量。
- 用户已在原会话继续运行时移除过期失败提示；超时测试等待真实挂载信号，避免固定毫秒延迟导致误报。
- 配套宿主补丁更新为当前源码，并覆盖重复请求、取消、维护期间拒绝、原父关系和新挂载失败释放。

## 0.3.67 (2026-10-08)

- 提问图文中的本地图片支持 Desktop 的 `dsh-app://app`，仍拒绝 Shell 页面、相对路径和危险协议。
- Local question images use the Desktop application's authenticated file route; shell pages, relative paths and unsafe schemes remain rejected.

## 0.3.66 (2026-10-08)

- 使用标题服务已有的用户输入聚合判断空会话，列名读取现有投影候选；写前仍复核当前标题，避免批量列名重复载入旧日志。
- Use the title owner's existing input aggregate and cached listing candidates, retaining the authoritative pre-write title check without cold-log batch reads.

## 0.3.65 (2026-10-08)

- 会话命名通过正式异步观察读取用户消息，释放观察后调用标题生成；真实 Session 验证不依赖已移除的 `events` 属性。
- Read title input through asynchronous session observations, releasing the observation before generation; cover the current Session class without an `events` property.

## 0.3.64 (2026-10-08)

- 恢复会话菜单自动重命名，提供写前复核及写后回读的批量调用入口；空会话使用可确认元数据命名。
- Restore Auto-rename through the public session-menu slot, with guarded batch naming and title readback; name empty sessions from recorded metadata.

## 0.3.63 (2026-10-08)

- 增加工作区文件夹吸顶补丁，保留原文件夹操作，嵌套标题按层级排列。
- Bundle the workspace sticky-header patch, retaining existing controls and stacking nested headers below ancestors.

## 0.3.61 (2026-10-08)

- 中断检查默认 4 路限量并行，最后轮次反向读取，保留原恢复顺序、失败重试和取消释放。
- Bound interruption scans to four concurrent reads and inspect final turns backwards, preserving resumption order, retries and cancellation cleanup.

## 0.3.60 (2026-10-07)

- 缩小图标绘制内容约三分之一，增加方框内的留白。
- Reduce icon artwork by one third with a centered, padded viewBox.

## 0.3.59 — 2026-10-07

- Open this plugin from the Plugins list to access its existing configuration and controls. Settings no longer duplicates its navigation entry.
- 在插件列表中点击本插件进入详情页，即可使用原有配置和操作界面；设置菜单不再重复显示该插件入口。

## 0.3.58 (2026-10-07)

- 为插件列表提供中英文名称与说明，并发布独立的 SVG 图标。
- Publish English and Chinese plugin display metadata and a dedicated SVG icon.
