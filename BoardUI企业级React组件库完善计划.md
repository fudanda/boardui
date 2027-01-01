# FanoQuench UI 企业级 React 组件库完善计划

> **现行入口**　[M8 清单与 UI 交接](#m8-tasks) · [本地开发与使用](README.md) · [M8.7-B/C 归档复验](tests/archive/README.md)。原混合版结果仅供对照。

**历史基线**　见[开发进度](#progress)。本文承接 [BoardUI 多设计风格改造方案](BoardUI多设计风格改造方案.md) 的 M6，记录 M7 的组件建设计划和 M8 的迁移预算。实施与复测见[首批试点](#records)、[后台页面布局](#layout-record)、[企业表单](#form-record)、[树表与树选择](#tree-record)、[组织与权限](#organization-record)、[全局工作区](#workspace-record)、[认证与安全交互](#security-record)、[配置与关联详情](#configuration-record)、[导入与导出](#transfer-record)、[文件管理](#files-record)和[数据展示与分析](#analytics-record)，最终结论见[综合验收](#acceptance-record)。

**首批已交付在线会话管理示例。** M7.1 和 M7.2 的原估算为 11～17 人天。可在 `/enterprise/sessions` 用模拟数据体验搜索、分页、列设置、权限差异和异步确认。

| 阅读目的 | 入口 |
|---|---|
| 确认工作边界和优先级 | [目标与基线](#scope) · [ArcBase 页面对照](#pages) |
| 查找现有代码和设计约束 | [复用与架构](#architecture) · [交互与数据约定](#contracts) |
| 领取组件任务 | [138 项能力清单](#inventory) · [13 个里程碑](#roadmap) |
| 复查首批实现 | [M7.1～M7.2 实施顺序和在线会话用例](#pilot) |
| 组织示例与验收 | [演示站](#examples) · [验收矩阵](#qa) |
| 评估工期与后续迁移 | [原预算](#budget) · [风险和暂缓项](#risks) · [现行 M8 顺序与验收来源](#m8-tasks) |

<a id="progress"></a>

## 开发进度

**M7 已验收 138/138 项，已完成 13/13 个里程碑。** [首批试点](#records) 10/10 条用例通过。字典和用户示例已完成[布局](#layout-record)与[企业表单](#form-record)验收。部门、菜单和角色示例已完成[树表与树选择](#tree-record)和[组织与权限](#organization-record)验收。[全局工作区](#workspace-record)已完成 10 项能力验收。[认证与安全交互](#security-record)已完成 12 项能力验收。[配置与关联详情](#configuration-record)已完成 10 项能力验收。[导入与导出](#transfer-record)已完成 2 项能力验收。[文件管理](#files-record)已完成 12 项能力验收。[数据展示与分析](#analytics-record)已完成 17 项能力验收。[M7.13 综合验收](#acceptance-record) 5/5 项通过。M8 进度单列于[现行清单](#m8-tasks)。

- [x] [M7.1 通用基础](#tasks-m7-1)　15 项
- [x] [M7.2 管理表格与查询](#tasks-m7-2)　24 项，另有 10 条试点用例
- [x] [M7.3 后台页面布局](#tasks-m7-3)　5 项
- [x] [M7.4 企业表单](#tasks-m7-4)　13 项
- [x] [M7.5 树表与树选择](#tasks-m7-5)　7 项
- [x] [M7.6 组织与权限](#tasks-m7-6)　11 项
- [x] [M7.7 全局工作区](#tasks-m7-7)　10 项
- [x] [M7.8 认证与安全交互](#tasks-m7-8)　12 项
- [x] [M7.9 配置与关联详情](#tasks-m7-9)　10 项
- [x] [M7.10 导入与导出](#tasks-m7-10)　2 项
- [x] [M7.11 文件管理](#tasks-m7-11)　12 项
- [x] [M7.12 数据展示与分析](#tasks-m7-12)　17 项
- [x] [M7.13 综合验收](#tasks-m7-13)　5 项整体验收

**如何标记完成**

1. 按[分项清单](#tasks)开发。对照[能力验收要点](#inventory)和[交付要求](#deliverables)核实后，把对应的 `- [ ]` 改为 `- [x]`，在同一次提交中更新本节计数和[验收记录](#records)。
2. 只有基础实现、尚未验证或存在阻塞时保留空框，在任务后写明进展或阻塞原因。复测发现回退时重新打开对应任务并修正计数。
3. 该阶段的任务和适用验收全部通过，再勾选上面的里程碑。138 项只统计 C 编号。试点用例、综合验收和 [M8 迁移](#m8-tasks) 分开跟踪。

<a id="scope"></a>

## 1. 目标与基线

让多个 React 项目能够按需使用同一套企业级组件。ArcBase 提供第一组真实需求，BoardUI 提供可组合、可换肤、可独立演示的实现。开发者可以只选一个输入控件、一张表格，或组合成完整后台页面。

| 工作范围 | 交付物 | 估算 |
|---|---|---:|
| M7 首批，已计入 M7 | 基础状态、查询、管理表格、在线会话试点 | 11～17 人天 |
| M7 全部 | 企业组件、通用接口、本地示例、文档和回归 | 65～102 人天 |
| M8 单独规划 | ArcBase 页面替换、真实接口和原业务行为验收 | 33～56 人天 |
| M7 与 M8 合计 | 两阶段的规划预算 | **98～158 人天** |

### 1.1 技术选择

- 保留 React、React Aria、Tailwind CSS v4 和源码自主管理方式。优先复用现有组件、语义 Token、排版工具、方向与滚动基础设施。
- BoardUI、Ant、Semi 使用相同的组件接口、状态和行为。通过预设变量与必要的部件样式表现差异。切换风格不能清空草稿、重置分页或丢失选择。
- 演示站沿用现有技术栈，默认中文，支持英文、浅色、深色和响应式布局。通用组件只接收所需的文案、数据、链接、状态和回调。
- 沿用现有源码目录。暂不拆分多个 npm 包，不为 Next.js、Vite+、React Router 分别开发组件版本。只处理被复用组件实际引入的宿主依赖。

### 1.2 分析基线

| 仓库 | 分支 | 提交 | 核查入口 |
|---|---|---|---|
| BoardUI | `feat/multi-design-styles` | `a96a4e1` | [基础组件](components/base/) · [应用组件](components/application/) · [外观验收记录](tests/appearance/README.md) |
| ArcBase | `refactor/arcbase-p10.8` | `6d91979a4` | `packages/admin-antd/src/page-registry.ts`、`packages/shared/src/foundation.ts`、`packages/admin-antd/src/App.tsx` |

本文的 BoardUI 链接相对于仓库根目录。ArcBase 路径相对于其独立仓库，下文以 `admin/` 简写 `packages/admin-antd/src/`。切换基线后先复核页面注册表和实际调用点。本文的现状判断来自源码，未以页面截图或线上数据验证。

<a id="pages"></a>

## 2. ArcBase 页面需求与优先级

### 2.1 16 个基础页面

“表格”统计可配置表格的直接引用或经文件列表、日志面板的间接使用。“主从”和“编辑”仅统计页面文件直接使用 `MasterDetailLayout` 和 `EditFormModal`。表中“—”表示未命中该项统计口径。里程碑列列出主要依赖，未逐项列出共用基础控件。

| 页面 | 注册路径 | 表格 | 主从 | 编辑 | 关键交互与主要里程碑 |
|---|---|:---:|:---:|:---:|---|
| 首页仪表盘 | `/` | — | — | — | 欢迎信息、权限可见的指标、点击跳转。M7.12 |
| 部门管理 | `/system/departments` | 直接 | — | 是 | 层级展开、上级选择、不可选节点提示。M7.2、M7.4、M7.5 |
| 用户管理 | `/system/users` | 直接 | 是 | 是 | 部门树、批量状态、禁选行、权限、导入导出。M7.2～M7.6、M7.8、M7.10 |
| 菜单管理 | `/system/menus` | 直接 | — | 是 | 树表、图标、上级菜单、字段联动。M7.4、M7.5 |
| 角色管理 | `/system/roles` | 直接 | — | 是 | 菜单授权、数据范围、成员分配。M7.4～M7.6 |
| 字典管理 | `/system/dicts` | 直接 | 是 | 是 | 字典与字典项联动、双编辑表单、标签。M7.2～M7.5 |
| 系统设置 | `/system/settings` | — | 是 | — | 设置导航、字段配置、策略和重置。M7.3、M7.4、M7.9 |
| 项目信息 | `/system/project-info` | 直接 | 是 | — | 详情、依赖表格、过滤。M7.1～M7.3 |
| API Key 管理 | `/system/api-tokens` | 直接 | — | 是 | 权限分组、过期时间、密钥展示与撤销。M7.4、M7.6、M7.8 |
| MCP 设置 | `/system/mcp` | — | — | — | 配置、只读和不可用提示。M7.1、M7.9 |
| 身份安全 | `/system/identity-security` | — | 是 | — | 会话策略、条件选项与保存反馈。M7.3、M7.4、M7.9 |
| 文件管理 | `/system/files` | 间接 | 是 | — | 列表与网格、上传、详情、预览、统计。M7.3、M7.11、M7.12 |
| 在线会话 | `/system/sessions` | 直接 | — | — | 关键词、终端筛选、单会话或全部会话确认。M7.1、M7.2，M7.8 补终端展示 |
| 登录日志 | `/system/login-logs` | 间接 | 是 | — | 时间和状态过滤、详情、导出、趋势。M7.2、M7.3、M7.10、M7.12 |
| 操作日志 | `/system/operation-logs` | 间接 | 是 | — | 耗时筛选、请求详情、JSON、统计。M7.2、M7.3、M7.10、M7.12 |
| 个人中心 | `/profile` | 间接 | 是 | — | 资料、密码、设备、头像和个人日志。M7.3、M7.8、M7.11、M7.12 |

**优先级依据**　8 个页面直接使用可配置表格，另有 4 个通过子面板使用，合计 12/16。9 个直接使用主从布局，6 个直接使用弹窗编辑表单。表格与主从布局覆盖的页面去重后为 **14/16（87.5%）**。这个比例衡量组件复用范围，不能换算为迁移进度。

### 2.2 基础页面之外的场景

| 场景 | ArcBase 对照入口 | BoardUI 应验证的能力 |
|---|---|---|
| 登录、外部身份与会话冲突 | `admin/pages/login/`、`packages/elements-antd/src/` | 登录方式插槽、验证码刷新、冲突选择、失败后继续输入 |
| 平台管理 | `admin/components/PlatformPage.tsx`、`PlatformSettings.tsx` | 企业列表、平台审计、登录设置、身份安全和存储配置 |
| 插件管理 | `admin/components/PluginPage.tsx` | 配置卡片、授权状态、更新提示、保留草稿和重试 |
| 动态业务页面 | `admin/components/CollectionPage.tsx`、`RecordPluginPage.tsx` | 查询、列表、详情、动态字段、附件和导出 |
| 全局后台框架 | `admin/App.tsx`、`admin/layouts/react-antd-admin/` | 五种布局、工作区标签、收藏、组织切换、偏好和锁屏 |

这五类场景单列，不计入 16 个基础页面。第三方插件自己的内部页面需要由对应维护方确认可迁移范围。

<a id="architecture"></a>

## 3. 复用基础与源码入口

### 3.1 现有实现怎样使用

| 能力 | BoardUI 现有入口 | 开发时的取舍 |
|---|---|---|
| 基础交互 | [按钮](components/base/buttons/) · [输入](components/base/input/) · [下拉选择](components/base/select/) · [组合框](components/base/combobox/) · [日期](components/base/date-picker/) | 沿用焦点、表单语义和方向支持。组合框已有多选，远程搜索在其上扩展 |
| 常规列表 | [Table](components/base/table/table.tsx) · [Pagination](components/base/pagination/pagination.tsx) | 保持普通表格轻量。复用现有分页按钮，增加总数、页大小与跳页能力 |
| 管理列表 | [DataTableExample](components/application/data-table/data-table.tsx) | 提取筛选、列、排序和选择交互。客户字段、购买信息和示例数据留在演示层 |
| 电子表格式编辑 | [DataGrid](components/application/data-grid/data-grid.tsx) · [数据工具](components/application/data-grid/data-grid-utils.ts) | 保留固定行高虚拟化、选区、粘贴校验、汇总和撤销重做。由外部负责持久化 |
| 树与权限 | [TreeView](components/base/tree-view/tree-view.tsx) · [Checkbox](components/base/checkbox/) | 保留树的键盘导航和展开行为。区分焦点、选中、勾选、半选与授权结果 |
| 反馈与表单 | [Modal 和 AlertDialog](components/base/modal/modal.tsx) · [Drawer](components/base/drawer/drawer.tsx) · [Toast](components/base/toast/) | 复用弹层与焦点管理。弹窗、抽屉共用表单内容和提交逻辑 |
| 外壳与搜索 | [AppShell](components/application/app-shell/) · [导航布局](components/application/dashboard/navigation-layout.tsx) · [菜单模型](components/application/dashboard/navigation-model.ts) | 沿用一棵业务菜单树和五种布局。支持外部控制选中项、品牌和操作区 |
| 团队与设置 | [成员管理](components/application/team-members/) · [设置行与分组](components/application/team-settings/shared.tsx) · [认证卡片](components/application/auth/) | 提取用户展示、设置行、字段和确认行为。演示账号、席位和套餐只留在示例中 |
| 文件 | [FileUpload](components/base/file-upload/file-upload.tsx) | 已扩展多文件选择、拖放和校验，支持外部上传回调、任务进度、取消、失败重试与本地模拟 |
| 统计与图表 | [统计卡片和容器](components/application/analytics/presentation.tsx) · [系列图表](components/application/analytics/series.tsx) · [分布图表](components/application/analytics/distributions.tsx) | 复用 BoardUI StatCards、Insights 的交互和计算逻辑，系列、标签、单位、数值格式和事件回调由宿主传入 |

**表格选型**　少量静态信息用 Table。需要查询、分页、批量操作和列偏好的管理页用 ProTable。重度录入、区域编辑或粘贴用 DataGrid。可编辑行、树形行与虚拟滚动按需要组合，首批只承诺已验证的组合。避免把固定行高算法直接套到高度不定的展开行。

### 3.2 推荐目录

下面是后续开发的归属建议。实际新增前先查找已安装实现，能组合解决的能力可作为子部件交付。

| 位置 | 主要职责 | 建议新增或扩展 |
|---|---|---|
| [components/foundations/](components/foundations/) | 外观、语言、方向、品牌、滚动 | 共用文案入口、可注入的导航与格式化能力 |
| [components/base/](components/base/) | 不含业务策略的交互控件 | tree-select、transfer、descriptions、alert、empty、result |
| [components/application/](components/application/) | 受控组合组件 | pro-table、query-filter、pro-form、schema-form、page-container、master-detail、workspace-tabs |
| 同一应用组件层 | 可复用的企业场景 | entity-picker、permissions、file-manager、import-export、audit-log，复用 auth、insights、team-settings |
| [components/application/docs/](components/application/docs/) 与 [app/components/](app/components/) | 本地组件目录、场景示例和使用文档 | 样例数据、异常模拟、示例导航、讲解文案 |
| [styles/](styles/) 与 [tests/appearance/](tests/appearance/) | 样式与验收 | [语义变量](styles/tokens/) · [风格预设](styles/presets/) · [部件样式](styles/components/) · 对应回归用例 |

复用方向为页面组合应用组件，应用组件调用基础组件，各层共用基础设施。基础组件不反向导入示例数据、页面路由或业务模块。按仓库 [AGENTS.md](AGENTS.md) 复用现有表单控件、图标、排版工具和 `cx()`。

### 3.3 仅处理真实存在的宿主依赖

[面包屑](components/base/breadcrumb/breadcrumb.tsx)、[侧边栏](components/application/dashboard/dashboard-sidebar.tsx)、[导航布局](components/application/dashboard/navigation-layout.tsx) 和 [演示站语言入口](components/foundations/language/language.tsx) 使用了 Next.js 接口。复用时检查实际依赖链。M7.1 处理首批组件遇到的直接或间接依赖，导航相关工作归入 M7.7。

- 通用导航接受当前项、普通链接、链接渲染方法或导航回调。页面地址解析、缓存和跳转由宿主处理。
- 组件接收文案和地区信息。演示站负责语言偏好、页面标题和示例数据翻译。
- 独立使用样例列明所需样式、字体、Provider、工具函数和依赖。验证不引入演示站路由、不读取全局模拟账号也能渲染和交互。

<a id="contracts"></a>

## 4. 交互与数据约定

以下是接口设计时要保证的行为，属性名称可在试点后确定。避免将 ArcBase 的权限码、业务字段或接口地址固化进通用组件。

| 对象 | BoardUI 负责 | 使用方负责 | 最小异常用例 |
|---|---|---|---|
| 列表和查询 | 展示行、分页、草稿条件、已生效条件，发出查询变化 | 提供稳定主键、行、总数、加载与错误状态。处理请求取消或过期响应 | 连续搜索 A、B，A 后返回仍显示 B |
| 行选择和批量操作 | 接受受控选中键、可选条件和选择范围，明确“本页”或“跨页” | 决定跨页规则、授权和最终提交的记录集合 | 禁选项不能通过全选进入提交集合。条件变化后按约定清空或保留 |
| 列与布局偏好 | 输出显隐、顺序、固定列、密度、分栏变更。支持恢复默认 | 可选持久化，按用户、组织、页面和版本隔离 | 旧列失效时仍有可见主列，切换组织不带出上一组织偏好 |
| 表单和弹层 | 初始化、字段联动、未保存提示、提交锁、错误定位和焦点恢复 | 提供数据、校验规则、保存回调与服务端错误 | 从记录 A 快速切到 B，A 的详情和错误不能写入 B |
| 树与权限 | 显示已选、半选、不可选和只读状态，支持外部控制联动规则 | 定义真实授权集合及继承关系，执行服务端校验 | 只展开、搜索或回显权限树不应新增授权 |
| 敏感信息 | 接受脱敏文本及允许的操作，按需查看，关闭后清除临时展示 | 决定能否读明文、复制或导出，负责审计 | 无权时不传明文，不能仅靠视觉遮盖隐藏 |
| 上传和预览 | 显示任务进度、失败、取消、重试和预览容器 | 提供上传方法、取消能力、访问授权、文档渲染和资源释放 | 取消后迟到的完成事件不能覆盖新任务，关闭后释放预览资源 |
| 多标签和工作区 | 展示标签、固定、排序、关闭指令和切换器 | 路由、页面缓存、关闭守卫、身份切换和锁屏验证 | 用户取消离开时，原标签、草稿与焦点仍可用 |

**首批表格约定**　沿用仓库已有的 `@tanstack/react-table` 处理适用的表格状态，保留 React Aria 的可访问交互。支持本地与服务端两种数据来源。服务端模式下不对当前页重复排序、过滤或分页。查询条件提交后回到第一页，刷新保持有效条件，删除末页最后一行后回到有效页。批量选择默认范围在示例中显式标出。

**表单约定**　新建、编辑和只读三种场景共享字段描述。外部错误可定位到字段或整个表单。提交失败保留输入并允许重试，成功再通知宿主刷新。SchemaForm 首批覆盖字符串、数字、布尔值、枚举、字符串数组、嵌套对象、敏感字段和自定义渲染，未知字段给出可识别提示。

<a id="inventory"></a>

## 5. 组件与能力清单

编号用于任务、用例和变更记录。**增强**表示已有相近实现，**提炼**表示从示例或局部能力中抽出通用接口，**新增**表示需要补齐可复用能力。新增项可以由现有控件组合实现。每项只列一个主交付阶段，其他阶段按需复用。

这 138 项包含组件、子部件和交互能力。名称用于规划，允许合并相近能力。比如树选择的单选与多选可以共享实现，列偏好可以是受控状态和工具函数。目录中的公开 API 以后续验证结果为准。

<a id="spec-1"></a>

### 5.1 基础交互与反馈

| 编号 | 组件或能力 | 处理 | 主交付 | 验收要点 |
|---|---|---|---|---|
| C01 | Button | 增强 | M7.1 | 加载时展示进度，阻止重复触发，失败后可重试 |
| C02 | ButtonGroup | 新增 | M7.1 | 分组按钮和分裂按钮，主操作与菜单键盘可达 |
| C03 | ActionMenu | 提炼 | M7.1 | 主次操作、更多菜单、窄屏收纳，保留禁用原因 |
| C04 | ConfirmDialog | 增强 | M7.1 | 基于 AlertDialog 支持异步确认、危险操作和失败保留 |
| C05 | Alert / Banner | 新增 | M7.1 | 区分提示、警告与错误，可插入重试操作 |
| C06 | Empty | 提炼 | M7.1 | 区分首次无数据和搜索无结果，提供创建或清空条件入口 |
| C07 | Result | 新增 | M7.1 | 成功、失败、403、404 和恢复操作 |
| C08 | LoadingState | 增强 | M7.1 | 统一整页、局部和按钮忙碌状态，刷新时避免布局闪动 |
| C09 | ErrorState | 新增 | M7.1 | 请求失败可重试，区分已有数据和首次加载失败 |
| C10 | CopyButton | 提炼 | M7.1 | 复制成功和剪贴板拒绝均有反馈 |
| C11 | EllipsisText | 新增 | M7.1 | 单行或多行省略，键盘用户可查看完整内容 |
| C12 | OverflowTagList | 新增 | M7.1 | 自动收纳、剩余计数、查看隐藏项 |
| C13 | StatusTag | 增强 | M7.1 | 状态映射为文字、图标与语义色，避免只靠颜色 |
| C14 | Descriptions | 新增 | M7.1 | 响应式标签值布局、跨列、长文本和缺失值 |

<a id="spec-2"></a>

### 5.2 企业级表格

| 编号 | 组件或能力 | 处理 | 主交付 | 验收要点 |
|---|---|---|---|---|
| C15 | Table | 增强 | M7.2 | 表头和固定列、滚动、密度及表格语义 |
| C16 | ProTable | 新增 | M7.2 | 受控查询、排序、分页、稳定行键、刷新、空态和错误态 |
| C17 | TreeTable | 新增 | M7.5 | 树形数据、缩进、受控展开、批量展开与收起 |
| C18 | EditableTable | 增强 | M7.4 | 复用编辑与表单能力，按行校验、提交、取消和恢复 |
| C19 | VirtualTable | 提炼 | M7.2 | 复用固定行高虚拟化，验证快速滚动、焦点与行身份 |
| C20 | TableToolbar | 新增 | M7.2 | 创建、刷新、导出、筛选和批量操作的可插拔区域 |
| C21 | ColumnSettings | 新增 | M7.2 | 显隐、顺序、固定列，保留必要列和恢复入口 |
| C22 | TableDisplaySettings | 新增 | M7.2 | 边框、斑马纹和密度，风格切换保留设置 |
| C23 | TableRowSelection | 增强 | M7.2 | 禁选行、受控选择、当前页与跨页范围明确 |
| C24 | BatchActionBar | 新增 | M7.2 | 已选数量、批量操作、取消选择和部分不可用提示 |
| C25 | TableActions | 新增 | M7.2 | 行操作优先级、溢出收纳、菜单关闭后焦点返回 |
| C26 | Pagination | 增强 | M7.2 | 总数、页大小、快速跳页与页码越界处理 |
| C27 | TableSummary | 提炼 | M7.2 | 合计、平均值和自定义汇总，区分本页与全量 |
| C28 | ResizableColumn | 提炼 | M7.2 | 指针和键盘调宽，最小宽度及剩余空间处理 |
| C29 | TablePreference | 新增 | M7.2 | 输出可保存配置，支持外部恢复、重置和旧配置容错 |
| C30 | DataGrid | 增强 | M7.2 | 保留编辑、粘贴、校验、汇总和历史记录，验证复用无回退 |

<a id="spec-3"></a>

### 5.3 查询与筛选

| 编号 | 组件或能力 | 处理 | 主交付 | 验收要点 |
|---|---|---|---|---|
| C31 | QueryFilter | 新增 | M7.2 | 条件草稿、查询、重置、展开和受控回填 |
| C32 | SearchToolbar | 新增 | M7.2 | 简单搜索、标准搜索和高级搜索自适应布局 |
| C33 | KeywordInput | 增强 | M7.2 | 回车、清空、防抖，中文输入法组词期间避免提前查询 |
| C34 | FilterSelect | 增强 | M7.2 | 单选、多选、“全部”与清空的值语义一致 |
| C35 | StatusSelect | 新增 | M7.2 | 支持业务提供状态枚举、标签和禁用值 |
| C36 | DateRangeFilter | 增强 | M7.2 | 起止日期、快捷区间、清空及边界说明 |
| C37 | NumberRangeFilter | 新增 | M7.2 | 数值范围、单位、零值和上下限校验 |
| C38 | AdvancedFilter | 新增 | M7.2 | 高级条件收起后保留输入并显示生效数量 |
| C39 | ActiveFilters | 新增 | M7.2 | 显示生效条件，可逐个移除或清空 |
| C40 | InstantFilter | 新增 | M7.2 | 即时变化与手动提交模式分离，避免重复查询 |

<a id="spec-4"></a>

### 5.4 企业表单

| 编号 | 组件或能力 | 处理 | 主交付 | 验收要点 |
|---|---|---|---|---|
| C41 | Form | 增强 | M7.4 | 统一字段注册、校验结果、初始值和提交状态 |
| C42 | FormField | 提炼 | M7.4 | 标签、必填、帮助和错误信息正确关联输入控件 |
| C43 | FormGrid | 新增 | M7.4 | 支持多列、跨列和窄屏单列 |
| C44 | FormSection | 提炼 | M7.4 | 分组、说明、折叠和含错误时自动定位 |
| C45 | ProForm | 新增 | M7.4 | 同步与异步校验、详情回填、字段联动、未保存退出确认 |
| C46 | ModalForm | 新增 | M7.4 | 新建和编辑弹窗、全屏、重复提交防护、关闭后焦点恢复 |
| C47 | DrawerForm | 新增 | M7.4 | 复用表单主体，窄屏适配、独立滚动和固定操作区 |
| C48 | SchemaForm | 新增 | M7.9 | 配置驱动、枚举、数组、嵌套字段、自定义控件和未知字段提示 |
| C49 | FormList | 新增 | M7.4 | 动态增删多行，稳定键保证错误信息不串行 |
| C50 | PasswordInput | 增强 | M7.8 | 显示隐藏、自动填充属性和可读按钮名 |
| C51 | PasswordStrength | 提炼 | M7.8 | 由外部规则计算和展示强度，逐条反馈 |
| C52 | TagInput | 提炼 | M7.4 | 录入、粘贴、去重、删除和错误反馈 |
| C53 | CheckCard | 新增 | M7.4 | 卡片式单选、多选与键盘操作 |
| C54 | IconPicker | 新增 | M7.5 | 图标分类、搜索、预览、清空和未知图标回退 |
| C55 | DateTimePicker | 增强 | M7.4 | 日期和时间联合输入，明确时区、格式与空值 |
| C56 | FormActions | 新增 | M7.4 | 保存、取消、重置和忙碌状态，支持弹窗与抽屉共用 |

<a id="spec-5"></a>

### 5.5 树结构与复杂选择

| 编号 | 组件或能力 | 处理 | 主交付 | 验收要点 |
|---|---|---|---|---|
| C57 | TreeView | 增强 | M7.5 | 搜索保留祖先路径，支持复选、半选、展开和只读 |
| C58 | TreeSelect | 新增 | M7.5 | 树形单选、搜索、禁用节点和清空 |
| C59 | MultiTreeSelect | 新增 | M7.5 | 树形多选、标签收纳，支持独立和联动勾选 |
| C60 | AsyncSelect | 增强 | M7.5 | 远程检索、分页加载、选中值回显和过期结果处理 |
| C61 | Transfer | 新增 | M7.6 | 双栏选择、双向移动、筛选、禁选和数量统计 |
| C62 | TreeTransfer | 新增 | M7.6 | 左侧树分组、右侧已选列表，跨搜索保留已选项 |
| C63 | EntityPicker | 新增 | M7.6 | 主键和显示字段映射，自定义条目与缺失记录提示 |
| C64 | UserPicker | 新增 | M7.6 | 头像、账号、部门、搜索与多选，可注入拼音匹配 |
| C65 | DepartmentPicker | 新增 | M7.6 | 层级部门选择、限定范围和禁选节点 |
| C66 | RolePicker | 提炼 | M7.6 | 从成员模板提取角色单选、多选和只读展示 |
| C67 | PermissionTree | 新增 | M7.6 | 菜单与按钮分层、半选、只读、全选、展开和外部联动规则 |
| C68 | PermissionPicker | 新增 | M7.6 | 分组检索与计数，筛选保留选中值，标出当前不可授予项 |
| C69 | DataScopePicker | 新增 | M7.6 | 可配置范围、跟随上级规则、指定部门多选，保留继承和空值差异 |

<a id="spec-6"></a>

### 5.6 后台布局与导航

| 编号 | 组件或能力 | 处理 | 主交付 | 验收要点 |
|---|---|---|---|---|
| C70 | AppShell | 增强 | M7.7 | 品牌、顶栏、菜单、账户、通知与内容插槽 |
| C71 | NavigationLayout | 增强 | M7.7 | 一棵外部菜单树驱动左侧、顶部、混合、双列和分组布局 |
| C72 | PageContainer | 新增 | M7.3 | 页面标题、工具栏、内容区、可用高度和滚动归属 |
| C73 | MasterDetailLayout | 新增 | M7.3 | 主从互换、折叠、宽度记忆、移动端返回和保留选中项 |
| C74 | SplitPane | 新增 | M7.3 | 指针与键盘调整分隔栏，限制最小和最大宽度 |
| C75 | NavListPanel | 新增 | M7.3 | 左侧列表、搜索、分页、行操作和当前项 |
| C76 | SectionNavigation | 新增 | M7.3 | 页内章节定位、活动项同步和窄屏切换 |
| C77 | WorkspaceTabs | 新增 | M7.7 | 固定、拖动排序、刷新、关闭当前或两侧、关闭其他或全部、全屏 |
| C78 | TabSwitcher | 新增 | M7.7 | 已打开页面列表、标签溢出、键盘切换和定位 |
| C79 | FavoriteMenus | 新增 | M7.7 | 收藏、取消收藏和不可访问条目处理 |
| C80 | OrganizationSwitcher | 提炼 | M7.7 | 受控企业或工作空间切换，展示进行中与失败状态 |
| C81 | Breadcrumb | 增强 | M7.7 | 受控路径、外部链接渲染、当前项和长路径收纳 |
| C82 | NavigationProgress | 新增 | M7.7 | 由宿主报告开始、结束和失败，快速连续切换后无残留 |
| C83 | PreferenceDrawer | 增强 | M7.7 | 布局、密度、显示选项、即时预览和恢复默认 |
| C84 | LockScreen | 新增 | M7.7 | 锁定界面、解锁输入和失败反馈，认证交给宿主 |

<a id="spec-7"></a>

### 5.7 文件管理与数据交换

| 编号 | 组件或能力 | 处理 | 主交付 | 验收要点 |
|---|---|---|---|---|
| C85 | FileUpload | 增强 | M7.11 | 多文件、拖放、大小与类型校验，接收真实上传回调 |
| C86 | UploadQueue | 新增 | M7.11 | 逐文件进度、取消、失败、重试和终态管理 |
| C87 | FileAttachment | 新增 | M7.11 | 附件列表、下载、删除确认和只读模式 |
| C88 | FileTypeIcon | 提炼 | M7.11 | 文件类型图标、未知类型回退 |
| C89 | FileNameCell | 新增 | M7.11 | 文件名、大小、截断和预览入口 |
| C90 | FileGridCard | 新增 | M7.11 | 缩略图、选择、上下文菜单和加载失败回退 |
| C91 | FileBrowser | 新增 | M7.11 | 文件夹、路径、分页、列表和网格切换，保持查询与选择 |
| C92 | FilePreview | 新增 | M7.11 | 按类型挂载预览器，支持加载失败、格式不支持与授权过期 |
| C93 | ImageViewer | 增强 | M7.11 | 缩放、旋转、图片切换、键盘退出 |
| C94 | FileDetail | 新增 | M7.11 | 元数据、关联信息和可用操作 |
| C95 | Watermark | 新增 | M7.11 | 普通内容和预览弹层水印，跟随容器大小变化 |
| C96 | AvatarCropper | 新增 | M7.11 | 图片裁剪、缩放、预览、取消和输出结果 |
| C97 | ImportDialog | 新增 | M7.10 | 模板下载、预检、重复策略、提交、逐行错误与结果汇总 |
| C98 | ExportButton | 新增 | M7.10 | 格式选择、任务状态、下载、失败重试和脱敏提示 |

<a id="spec-8"></a>

### 5.8 企业数据展示与安全交互

| 编号 | 组件或能力 | 处理 | 主交付 | 验收要点 |
|---|---|---|---|---|
| C99 | UserDisplay | 提炼 | M7.6 | 头像、姓名、账号和部门，处理无头像与缺失字段 |
| C100 | UserPreviewCard | 新增 | M7.6 | 悬浮或键盘打开详情，支持受控加载和关闭 |
| C101 | DictTag | 新增 | M7.5 | 字典值映射文字、颜色和图标，未知值可读 |
| C102 | SensitiveText | 新增 | M7.8 | 默认脱敏、受控查看、拒绝和重新隐藏 |
| C103 | SensitiveInput | 新增 | M7.8 | 区分未更改、替换、清空，不把掩码作为新值提交 |
| C104 | SecretDisplay | 新增 | M7.8 | 受控显示、隐藏、复制和关闭清理，遵守外部查看限制 |
| C105 | DateTimeText | 增强 | M7.1 | 绝对与相对时间、时区、地区和空值 |
| C106 | SessionClientTag | 新增 | M7.8 | 终端、设备、浏览器标识和未知终端回退 |
| C107 | JsonViewer | 新增 | M7.12 | 展开、折叠、复制、长内容和无效 JSON 回退 |
| C108 | DetailPanel | 新增 | M7.9 | 弹窗或侧栏详情，支持字段分组、加载和错误 |
| C109 | EntityReference | 新增 | M7.9 | 对象引用、访问受限与外部跳转回调 |
| C110 | RelationPanel | 新增 | M7.9 | 关联分组、筛选、刷新、空态和按需加载 |
| C111 | LogDetail | 新增 | M7.12 | 基本信息、请求参数、响应内容和脱敏字段 |
| C112 | Timeline | 新增 | M7.12 | 操作历史、事件类型、时间和详情插槽 |

<a id="spec-9"></a>

### 5.9 登录、身份与系统设置

| 编号 | 组件或能力 | 处理 | 主交付 | 验收要点 |
|---|---|---|---|---|
| C113 | LoginForm | 提炼 | M7.8 | 账号密码、登录方式插槽、提交中和表单级错误 |
| C114 | CaptchaInput | 新增 | M7.8 | 验证码展示、刷新、输入和过期提示，支持替代说明 |
| C115 | ExternalLogin | 提炼 | M7.8 | 外部身份入口、加载、取消和失败重试 |
| C116 | SessionConflictDialog | 新增 | M7.8 | 设备信息、冲突选项、确认与取消 |
| C117 | SessionList | 新增 | M7.8 | 当前设备标识、会话列表和退出确认 |
| C118 | ChangePasswordForm | 提炼 | M7.8 | 密码规则、确认输入和提交错误，成功清除敏感值 |
| C119 | SettingsLayout | 提炼 | M7.9 | 设置模块导航、详情和窄屏返回 |
| C120 | SettingsSection | 提炼 | M7.9 | 标题、说明、分组和可选操作 |
| C121 | SettingRow | 提炼 | M7.9 | 标题、辅助说明、控件、只读状态和窄屏换行 |
| C122 | SettingsCard | 提炼 | M7.9 | 模块入口、状态和不可用说明 |
| C123 | PolicyEditor | 新增 | M7.9 | 条件选项、默认值、继承、筛选与重置 |
| C124 | VersionInfo | 新增 | M7.9 | 版本、更新说明和宿主提供的更新状态 |

<a id="spec-10"></a>

### 5.10 统计与图表

| 编号 | 组件或能力 | 处理 | 主交付 | 验收要点 |
|---|---|---|---|---|
| C125 | StatCard | 增强 | M7.12 | 指标、变化率、趋势、权限可见性与点击回调 |
| C126 | StatGrid | 提炼 | M7.12 | 响应式卡片排列、加载占位和动态数量 |
| C127 | ChartPanel | 提炼 | M7.12 | 标题、单位、时间范围、工具栏和状态 |
| C128 | LineChart | 提炼 | M7.12 | 多系列趋势、缺失值与格式化 |
| C129 | AreaChart | 提炼 | M7.12 | 面积趋势与区间提示 |
| C130 | BarChart | 提炼 | M7.12 | 分组、堆叠与横向布局 |
| C131 | PieChart | 提炼 | M7.12 | 饼图和环形图、图例与零总量处理 |
| C132 | HeatmapChart | 提炼 | M7.12 | 活跃度、日期与时间段分布，区分零值和缺失 |
| C133 | ScatterChart | 提炼 | M7.12 | 散点、气泡大小、极值和提示 |
| C134 | SankeyChart | 提炼 | M7.12 | 流向、节点名称冲突处理与悬浮明细 |
| C135 | TreemapChart | 新增 | M7.12 | 层级占比、矩形标签和小区域提示 |
| C136 | MixedChart | 新增 | M7.12 | 柱线组合、不同量纲和图例 |
| C137 | DataBar | 提炼 | M7.12 | 表格内比例条、数值文本与上下限 |
| C138 | ChartState | 新增 | M7.12 | 加载、空数据、失败重试和文本摘要 |

<a id="roadmap"></a>

## 6. 实施顺序与交付点

共 25 项增强、31 项提炼和 82 项新增。先让组件能独立使用，再在场景中验证。各阶段同步交付适用的三种风格、两种语言、本地文档、示例和测试。M7.13 负责跨组件问题与最终复核。

| 里程碑 | 组件编号 | 依赖 | 可检查的阶段成果 | 人天 |
|---|---|---|---|---:|
| M7.1 通用基础 | C01～C14、C105 | 现有基础控件 | 异步确认、错误、空态、详情和时间展示。抽离首批实际遇到的宿主依赖 | 3～5 |
| M7.2 管理表格与查询 | C15～C16、C19～C40 | M7.1 | 在线会话列表完成受控查询、列偏好、分页、行操作与异常恢复 | 8～12 |
| M7.3 后台页面布局 | C72～C76 | M7.1 | 以字典列表和用户分栏验证布局调整、窄屏返回和选中项保持 | 4～6 |
| M7.4 企业表单 | C18、C41～C47、C49、C52～C53、C55～C56 | M7.1，行编辑依赖 M7.2 | 同一套字段用于弹窗、抽屉和行编辑。验证回填、联动、提交失败与未保存提示 | 6～9 |
| M7.5 树表与树选择 | C17、C54、C57～C60、C101 | M7.2、M7.4 | 部门和菜单样例支持树表筛选、上级选择、类型联动与图标选择 | 5～8 |
| M7.6 组织与权限 | C61～C69、C99～C100 | M7.3～M7.5 | 角色分配用户、菜单和数据范围。验证半选、继承、搜索和禁选项 | 5～8 |
| M7.7 全局工作区 | C70～C71、C77～C84 | M7.3、现有五种布局 | 标签、收藏、组织、面包屑、偏好与锁屏共用导航状态，提供宿主事件 | 5～8 |
| M7.8 认证与安全交互 | C50～C51、C102～C104、C106、C113～C118 | M7.1、M7.4 | 登录、冲突、密码、会话与密钥样例覆盖拒绝和取消路径 | 5～8 |
| M7.9 配置与关联详情 | C48、C108～C110、C119～C124 | M7.3、M7.4、M7.8 | 系统设置、MCP 和身份策略共用动态字段，支持详情和关联信息 | 4～7 |
| M7.10 导入与导出 | C97～C98 | M7.2、M7.4 | 用户导入预检与正式导入分开，支持模板、重复策略和按条件导出 | 3～5 |
| M7.11 文件管理 | C85～C96 | M7.2、M7.3、M7.4 | 上传队列和浏览器共用文件模型，验证预览、取消、重试、水印和头像裁剪 | 8～12 |
| M7.12 数据展示与分析 | C107、C111～C112、C125～C138 | M7.2、M7.3、M7.9 | 首页、日志、文件统计共用数据接口，详情支持脱敏 JSON 和事件记录 | 5～8 |
| M7.13 综合验收 | 全量回归 | M7.1～M7.12 | 补足企业示例与目录文档，执行跨组件回归并记录阻塞项、证据和复测结果 | 4～6 |

### 6.1 交付顺序与边界

1. **M7.1～M7.5 核心能力**。通过在线会话、字典主从列表、部门树表、菜单表单确认通用结构。用户管理先接入列表、分栏和编辑。
2. **M7.6～M7.10 企业管理**。补齐组织选择、权限、全局工作区、身份与设置，再完成用户管理的授权和数据交换流程。
3. **M7.11～M7.13 文件与分析**。拿文件和日志验证多视图、异步任务、长内容与统计，最后归并验证已有示例和新增场景。

里程碑顺序按业务价值编排。M7.2 与 M7.3 在基础状态稳定后可以分别推进。M7.10 可使用已有文件选择控件，预检和导入由外部回调模拟。M7.11 统一上传任务模型后再复核两者的失败和重试行为，避免开发两套队列。

### 6.2 高风险场景的设计决策

- **权限树**。菜单和按钮分别保留标识。部分子项选中可展示上级半选，勾选父级是否联动由外部规则决定。用“只有一个子按钮获权”的样例验证回显、检索和保存。对照 `admin/components/permissions/MenuPermissionPanel.tsx` 和 `menu-check-state.ts`。
- **成员分配**。同一选择集合支持扁平与部门树视图。部门节点可仅用于导航，已选成员不因当前筛选结果为空而消失。对照 `admin/components/UserTransferSelect.tsx`。
- **主从布局**。目录和详情各自滚动。拖动分隔栏后切至窄屏，点进详情再返回，应恢复原列表位置与选中项。对照 `admin/components/MasterDetailLayout.tsx`。
- **工作区标签**。固定、排序、关闭和批量关闭先发出操作意图。由宿主确认可离开后更新受控标签集合。对照 `admin/layouts/react-antd-admin/LayoutTabbar.tsx`。
- **文件预览**。图片、文本和 JSON 优先提供内置展示。Markdown、PDF、Office、OFD、音视频等通过可选渲染器接入，未安装时显示可用操作。对照 `admin/components/FilePreviewModal/index.tsx`、`admin/components/FilePreviewLayer.tsx` 与 `packages/elements-antd/src/files.tsx`。

<a id="pilot"></a>

## 7. 首批开发手册 · M7.1 和 M7.2

### 7.1 试点选择

在线会话具备真实后台的典型查询、表格、权限差异和危险操作，又不依赖组织树或完整权限编辑器。使用本地模拟数据和可控异步响应，不连接真实会话接口。终端类型先用通用状态标签，M7.8 再验证专用终端组件。

| ArcBase 参考文件 | 要提取的通用需求 |
|---|---|
| `admin/pages/system/sessions/OnlineSessionsPage.tsx` | 稳定的会话行键、关键词、终端过滤、权限可见性及两种下线范围 |
| `admin/components/ConfigurableTable.tsx` | 列显隐、固定列、密度、可用宽度、列偏好及重置 |
| `admin/components/list-page/` | 查询和列表参数、选择、分页、批量状态及操作列 |
| `admin/components/ResponsiveTableActions.tsx` | 操作优先级、窄屏收起、更多菜单和焦点 |
| `packages/table-antd/src/BasicTable.tsx` | 容器高度、工具栏和表格滚动区域协作 |

<a id="pilot-steps"></a>

### 7.2 六步实施

以下六步已实施。第 3、4 步列出实际目录，第 9.3 节记录各组件的组合方式与限制。

| 步骤 | 工作内容与入口 | 完成条件 | 人天 |
|---|---|---|---:|
| 1 · M7.1 | 从 [按钮](components/base/buttons/)、[弹层](components/base/modal/)、[外观](components/foundations/appearance/) 和 [语言](components/foundations/language/) 追踪依赖，确定忙碌、禁用、加载和失败约定 | 独立样例能渲染，页面对象和示例数据只由宿主提供 | 1～2 |
| 2 · M7.1 | 复用 [菜单](components/base/dropdown/) 和 [确认弹窗](components/base/modal/modal.tsx)，在 `components/base/` 补齐反馈、详情、文本、标签和操作部件 | 单独演示加载、无数据、无结果、重试、复制失败及异步确认 | 2～3 |
| 3 · M7.2 | 基于 [Table](components/base/table/) 和 [DataTableExample](components/application/data-table/) 提取受控列表。已新增 `components/application/pro-table/` | 行键、列、行操作、加载、空态、本地和服务端分页排序可独立使用 | 3～4 |
| 4 · M7.2 | 复用 [SearchField](components/base/search-field/)、[ComboBox](components/base/combobox/) 和 [日期范围](components/base/date-picker/)。已新增 `components/application/query-filter/` | 简单、标准、高级查询可独立使用，也可接入表格。覆盖清空、重置和连续搜索 | 2～3 |
| 5 · M7.2 | 组合列设置、密度、批量操作、分页和自适应操作菜单。对照 [表格样式](styles/components/table.css) 与 [DataGrid](components/application/data-grid/) | 完成首批列表功能。借助独立表格示例补测会话页没有的多选、列调宽、汇总与固定行高虚拟化 | 2～3 |
| 6 · M7.2 | 接入 [本地目录](components/application/docs/components-index.ts)、[详情页](components/application/docs/component-detail.tsx) 和 [验收目录](tests/appearance/) | 完成在线会话示例、三套风格和双语检查，记录结果、已知限制和下一批调整 | 1～2 |
| **首批合计** | **步骤 1～2 为 M7.1，步骤 3～6 为 M7.2** | **已计入 M7 全部预算** | **11～17** |

建议的组合结构如下。查询栏和工具栏可作为独立组件使用，表格内容由使用方提供列定义。

~~~text
在线会话示例
├── QueryFilter       关键词、终端类型、查询、重置
├── ProTable
│   ├── TableToolbar  刷新、列设置、显示设置
│   ├── Table         用户、终端、IP、地点、浏览器、系统、操作
│   └── Pagination    总数、页大小、当前页
└── ConfirmDialog     仅此会话 / 该用户全部会话
~~~

<a id="pilot-cases"></a>

### 7.3 可重复的试点验收

准备多页模拟记录。同一用户至少有两个不同终端，另备不可操作行、缺失地点、长用户名和未知终端。模拟响应可切换为延迟、乱序、空结果、失败后成功。每条用例从已知数据和偏好开始。

| 用例 | 操作 | 预期结果 |
|---|---|---|
| S01 | 从第 2 页输入中文关键词、选终端并查询，再重置 | 组词未结束时不误提交。查询回到第 1 页，重置同时清除条件和已生效标签 |
| S02 | 快速提交两次查询，让第一次最后返回 | 列表和总数与第二次查询一致，加载标记正确结束 |
| S03 | 更改页大小、切换排序、刷新 | 参数保持一致，服务端模式不再对返回页二次切分或排序 |
| S04 | 依次模拟初始无数据、筛选无匹配、请求失败和重试成功 | 反馈文案与操作各不相同，重试保留条件 |
| S05 | 隐藏、固定、调宽、重排列，刷新后恢复默认 | 保存与还原可用，主列和操作区始终可达，换用户后偏好隔离 |
| S06 | 比较可操作与只读用户，键盘打开更多菜单并取消 | 只读状态不能触发受限回调，取消后焦点回到触发位置 |
| S07 | 对多终端用户分别确认单会话和全部会话，再执行一次取消 | 第一次仅传当前会话标识，第二次传用户级范围，取消不产生模拟变更 |
| S08 | 连续点击确认，模拟失败再重试，最后移除末页最后一行 | 一次操作只有一个在途提交。失败保留选择，成功刷新并回到有效页 |
| S09 | 保持查询和确认弹窗打开，切换风格、明暗和语言 | 草稿、分页、目标记录与选项不丢失，无旧语言残留或弹层错位 |
| S10 | 在窄屏打开操作菜单，滚动表格，随后用键盘恢复首行 | 页面无意外横向溢出，表格内部横滚可达，滚动遮罩回顶消失 |

**首批退出条件**　完成 C01～C16、C19～C40 和 C105 的适用验收，并记录 S01～S10 的实际结果。C17 树形行、C18 行编辑分别在 M7.5、M7.4 验收。若固定列与虚拟渲染、批量选择语义或独立复用暴露额外工作，先记录限制并重新估算后续阶段。

<a id="examples"></a>

## 8. 演示站与开发文档

### 8.1 企业管理示例区

“企业管理”示例区已接入全站导航，包含[在线会话](app/enterprise/sessions/page.tsx)、[字典管理](app/enterprise/dictionaries/page.tsx)、[用户管理](app/enterprise/users/page.tsx)、[部门管理](app/enterprise/departments/page.tsx)、[菜单管理](app/enterprise/menus/page.tsx)、[角色管理](app/enterprise/roles/page.tsx)、[全局工作区](app/enterprise/workspace/page.tsx)、[认证与安全](app/enterprise/security/page.tsx)、[配置与关联详情](app/enterprise/configuration/page.tsx)、[文件管理](app/enterprise/files/page.tsx)和[数据展示与分析](app/enterprise/analytics/page.tsx)。导入与导出在用户管理工具栏中。

| 批次 | 页面组合 | 应能验证的操作 |
|---|---|---|
| 首批 | 在线会话 | 查找、分页、列偏好、受限操作、异步确认 |
| 核心布局与表单 | 用户、部门、菜单、字典管理 | 选中部门后刷新右侧列表，编辑、取消、切换记录、树表展开 |
| 组织与授权 | 角色管理、用户授权、API 密钥 | 用户穿梭、半选回显、范围切换、密钥复制与撤销确认 |
| 全局工作区 | 用户、部门、角色、菜单、字典及审核员视图 | 切换布局、管理标签、保护草稿、收藏、组织切换与锁屏 |
| 认证与安全 | 登录验证、密码、设备、敏感信息 | 登录冲突、取消与重试、会话退出确认、密钥查看及敏感值变更 |
| 配置与关联详情 | 系统设置、MCP 设置、身份策略、版本信息 | 动态校验、继承与重置、未保存保护、关联筛选、受限访问和加载重试 |
| 导入与导出 | 用户管理工具栏 | 下载模板、逐行预检、重复策略、确认导入、按部门和搜索条件跨页导出、脱敏与失败重试 |
| 文件管理 | 文件浏览器、上传队列、附件列表、详情与预览弹窗 | 目录切换、查询与选择、取消和重试、只读与删除确认、水印、授权过期和头像裁剪 |
| 系统管理 | 系统设置、个人中心、身份安全 | 设置导航、动态字段、只读、失败重试、会话和密码 |
| 文件与分析 | 文件管理、登录日志、操作日志、首页指标 | [文件管理](#files-record)与[数据展示与分析](#analytics-record)已分别验收，跨页回归见[综合验收](#acceptance-record) |

示例使用虚构数据，提供可重置的本地状态。危险操作只改变演示数据。独立组件示例和组合页面共享同一实现。M7.13 核对上述场景的组合效果，无需逐页重写 ArcBase 的完整业务流程。

<a id="deliverables"></a>

### 8.2 每项公开组件的交付物

逐项核对以下要求，完成状态统一记在[分项清单](#tasks)。

- 在 [组件索引](components/application/docs/components-index.ts) 注册本地入口，核对 [预览路径](components/application/docs/component-preview-hrefs.ts) 与 [组件详情](components/application/docs/component-detail.tsx)。
- 提供中文名、英文名、用途、适用边界、基础用法和完整企业场景。子部件可在父组件页演示。
- 标明属性、类型、默认值、事件、受控与非受控行为、键盘操作和所需依赖。
- 提供可复制的示例代码、加载与异常切换。检查 [生成脚本](scripts/catalog-docs.mjs) 与 [属性说明](scripts/prop-descriptions.mjs) 是否覆盖实际导出。
- 中英文覆盖按钮、提示、示例数据、无障碍名称、空状态和错误。邮箱、编号、代码和原始数据保持原值。
- 记录组件编号、适用场景、测试命令、运行结果和限制，链接到对应验收记录。

<a id="qa"></a>

## 9. 验收矩阵与复测方法

### 9.1 每批适用的检查

下表是各阶段的验收要求。测试按风险分层，关键流程覆盖三套风格，重点组合交叉复测。记录实际环境、视口和未覆盖项。

| 维度 | 范围 | 可通过的表现 |
|---|---|---|
| 视觉 | BoardUI、Ant、Semi 各自浅色和深色 | 语义色、字号、字重、密度、边框、焦点清晰，弹层和门户跟随当前预设 |
| 文案 | 默认中文与英文，长文本、混排、空值 | 标签、日期、数值和提示匹配地区，无未翻译的操作文案 |
| 视口 | 建议 1440、1024、768、390、320 像素宽，100% 缩放 | 页面无意外溢出，必要的局部横滚可用，移动端主从返回和弹窗操作可达 |
| 状态 | 默认、悬停、按下、聚焦、禁用、只读、加载、空、错误、选中、半选、提交中 | 适用状态均有区分，禁用和取消不会造成数据变更 |
| 键盘与方向 | Tab、方向键、Enter、Space、Escape，适用组件加 RTL | 顺序合理，关闭弹层恢复焦点，方向性图标及抽屉运动一致 |
| 内部滚动 | 长表格、树、抽屉和设置面板 | 复用 [ScrollFade](components/foundations/scroll-fade/scroll-fade.tsx)，顶部无模糊，滚动逐渐显现，回顶清除，不遮挡标题与操作 |
| 状态保持 | 连续切换风格、明暗、语言、布局与密度 | 当前记录、选择、表单草稿和有效查询保留，无重复提交和焦点丢失 |
| 数据与性能 | 空列表、多页、长字符串、大量记录、乱序请求 | 无错行和重复请求。记录数据量、操作和耗时，按同一环境的基线判断变化 |
| 独立复用 | 只导入目标组件、必要依赖和样式 | 不依赖演示账号、固定路由、ArcBase API 或页面级模拟数据 |

### 9.2 现有检查入口

在仓库根目录运行适用检查，具体执行结果见下方分批记录。

~~~sh
npm run typecheck
node --test tests/appearance/grid.test.mjs tests/appearance/preferences.test.mjs tests/appearance/navigation.test.mjs
node --test tests/appearance/language.test.mjs tests/appearance/demo-language.test.mjs tests/appearance/catalog.test.mjs
npm run build
~~~

浏览器验收遵循 [项目规则](AGENTS.md)，参考 [多风格验收记录](tests/appearance/README.md)。将类型检查、行为测试、构建、浏览器观察和真实业务联调分开记录。M7 的模拟操作不能代替 M8 的真实接口验收。

<a id="records"></a>

### 9.3 M7.1、M7.2 首批验收记录 · 2026-12-30

**已通过 39 项能力和 10 条在线会话用例。** 在 Windows、Node 24.13.0、ego lite 的本地演示环境验收。入口为“企业管理 → 在线会话”（`/enterprise/sessions`），[示例代码](components/application/enterprise/online-sessions.tsx) 与[模拟数据](components/application/enterprise/sessions.ts) 由宿主维护。恢复示例数据会重建 41 条虚构会话，恢复列偏好需单独使用“表格设置 → 恢复默认”。

#### 实现入口与使用约定

| 编号 | 入口 | 可复用方式 |
|---|---|---|
| C01～C04 | [按钮](components/base/buttons/button.tsx)、[分裂按钮与操作菜单](components/base/buttons/action-menu.tsx)、[确认弹窗](components/base/modal/modal.tsx) | 宿主控制 `pending`。确认用 `AlertDialog`，`onConfirm` 返回 Promise 时锁定提交，失败交给 `onConfirmError` 提示。用 Tab、Enter 打开次要操作，Esc 返回触发按钮。 |
| C05～C14、C105 | [反馈](components/base/feedback/feedback.tsx)、[详情与时间](components/base/feedback/details.tsx) | `Result` 页面演示空态、加载、重试和 403/404。`DateTimeText` 接受时区和相对时间基准。聚焦省略文本可读全文，标签按可用宽度收纳。 |
| C15～C16、C20～C29 | [ProTable](components/application/pro-table/pro-table.tsx)、[工具栏与列设置](components/application/pro-table/controls.tsx)、[偏好模型](components/application/pro-table/model.ts) | 必传稳定 `getRowId`、受控 `query` 和 `onQueryChange`。传 `total` 时宿主提供当前页并负责排序，省略时对本地数据排序后分页。远程汇总只统计本页。`selection.scope` 明确选择本页或跨页，跨页 ID 的有效性由宿主校验。 |
| C19、C30 | [VirtualTable](components/application/pro-table/virtual-table.tsx)、[DataGrid](components/application/data-grid/data-grid.tsx) | 前者复用固定行高虚拟窗口，只读。编辑、选区粘贴与撤销使用后者。未承诺树形行、可变高度与虚拟编辑的任意组合。 |
| C31～C40 | [QueryFilter 与字段](components/application/query-filter/query-filter.tsx)、[区间筛选](components/application/query-filter/range-filters.tsx) | `value` 是已生效条件，可用 `draft` 和 `onDraftChange` 接管草稿。默认手动提交，`instant` 默认防抖 300 毫秒。日期按本地时区包含起止两天，单选全部为 `""`，多选全部为 `[]`。 |

`ProTable` 默认不持久化。设置 `preferenceKey` 时由宿主按租户、用户和表格区分，或通过 `preference` 和 `onPreferenceChange` 接入外部存储。焦点在列分隔条时左右键每次调节 8 像素，拖动可连续调宽。窄表优先保留横滚空间，放不下的固定列恢复普通滚动，多项行操作收进菜单。完整用法见[本地目录样例](components/application/docs/catalog-enterprise.tsx) 和 [ButtonGroup 分裂按钮](components/application/docs/catalog-base.tsx)。

#### 在线会话实测

| 用例 | 观察结果 |
|---|---|
| S01 | 第 2 页查询“林若安”加桌面端得到 1 条，重置为 41 条。模拟输入法组合期间按回车未提交，结束后可提交。 |
| S02 | 开启慢速网络，连续查询“许知远”和“林若安”。慢请求结束后仅保留后者的 S-8401、S-8420、S-8439。 |
| S03 | 每页 20 条、登录时间升序，第二页刷新仍以 S-8421 开头且有 20 条。跳转 999 限制到第 3 页。 |
| S04 | 模拟空列表和无匹配结果分别提供恢复和清除入口。模拟加载失败后重试保留关键词和 3 条结果。 |
| S05 | 列显隐、移动、固定及跨账号隔离通过。指针和键盘可调宽，刷新后 218 像素保留，恢复默认回到 210。紧凑、斑马纹和边框跨风格保留。 |
| S06 | 只读菜单禁用下线，键盘可打开菜单，Esc 返回对应行的更多操作。 |
| S07 | 全部会话下线使 41 条变为 38 条。恢复数据后，取消保持 41 条，单会话下线仅删除目标记录。 |
| S08 | 双击确认后模拟失败，范围仍为全部，重试成功。移除第 3 页唯一一条后剩余 40 条，回到第 2 页。 |
| S09 | BoardUI、Ant、Semi × 浅深色 × 中英文共 12 组，弹窗标题随语言切换，查询草稿、页码、记录与范围保留。 |
| S10 | 上述组合分别测 1440、1024、768、390、320 像素宽，共 60 组。无页面横溢，表内横滚、固定表头和遮罩通过。320 像素下菜单可达，Ctrl+Home 回到首行后滚动和遮罩都为 0。 |

**补充复测**　高级表格首屏禁选 2 行，全选 3 行，跨页加选后共 4 行。本页数量合计 15，时长平均 6。万行虚拟表格快速到末尾时渲染 14 行，焦点记录 REQ-10002 和末行 REQ-20000 可定位。DataGrid 编辑、撤销与重做通过。即时多选、零值范围、逆序校验、快捷日期、移除条件、状态过滤、分裂按钮、键盘提示和标签展开均已实测。

**检查与复测**　`npm run typecheck`、`node --test tests/appearance/*.test.mjs`（95 项）、`node tests/appearance/catalog-docs.mjs`（118 份文档、220 个示例）、`node tests/appearance/standalone.mjs --tables --semi` 和 `npm run build`（152 个静态页面）通过。[模型测试](tests/appearance/enterprise.test.mjs) 同时检查可复用组件的传递依赖，未引入 Next.js、React Router 或演示业务。用 ego-browser 在上述页面调用[浏览器验收脚本](tests/appearance/enterprise.mjs) 的 `checkSessionDialog(page)` 和 `checkSessionLayout(page)`。前者需先输入草稿、保留分页并打开确认框，后者需关闭弹窗并恢复默认表格和示例记录。

**限制**　Windows 拒绝了测试工具的剪贴板写入。复制成功和拒绝通过模拟接口验证，双单元格粘贴与非法数字整批取消通过浏览器合成粘贴事件验证。系统剪贴板端到端链路待有条件时复测。未连接真实会话、执行 ArcBase 页面迁移或测量生产性能。11～17 人天仍为原估算，未统计实际人天。

<a id="layout-record"></a>

### 9.4 M7.3 后台页面布局验收记录 · 2026-12-30

**示例入口**　`/enterprise/dictionaries` 提供 12 组字典，可查找字典、查看键值映射和详情。`/enterprise/users` 按部门筛选 29 名示例成员，可搜索、分页并查看角色分布。两个页面共用[分栏示例](components/application/enterprise/enterprise-directory.tsx)，右侧表格复用 `ProTable`。五个布局组件均可在本地组件目录单独体验。

| 编号与源码 | 接入方式与行为 |
|---|---|
| C72 [PageContainer](components/application/page-layout/page-container.tsx) | 在有确定高度的父容器内固定标题和工具栏。默认由内容区滚动，分栏时传 `scroll="panels"`，由各栏独立滚动并显示顶部渐隐。 |
| C73 [MasterDetailLayout](components/application/page-layout/master-detail-layout.tsx) | 由调用方管理 `selectedKey`，将 `master` 提供的选择回调交给列表。支持折叠、换边与窄屏返回。按需提供按租户、用户和页面区分的 `preferenceKey`，保存栏宽、位置和折叠状态。 |
| C74 [SplitPane](components/application/page-layout/split-pane.tsx) | 按容器可用宽度调整。默认两栏最小宽度为 240 和 360 像素，分隔栏为 16 像素。支持拖动、方向键微调、Shift 加速、Home/End 和双击复位。临时缩窄保留用户设定的宽度。 |
| C75 [NavListPanel](components/application/page-layout/nav-list-panel.tsx) | 组合搜索、分页和行操作。过滤结果不强制改变选中项，行菜单可独立操作。窄屏返回列表时保留搜索、页码和焦点。 |
| C76 [SectionNavigation](components/application/page-layout/section-navigation.tsx) | 传入含 `id`、`label`、`content` 的章节列表。滚动时同步当前章节，可通过 `onActiveChange` 获取变化。窄栏改用下拉选择跳转。 |

**浏览器验收**　使用 ego-lite 在本地演示站运行[布局验收脚本](tests/appearance/page-layout.mjs)。`verifyDirectory` 分别检查字典与用户页面，覆盖 BoardUI、Ant、Semi × 浅色与深色 × 中文与英文 × 1440、1024、768、390、320 像素宽，高度为 844 像素。两个页面各 60 组，共 120 组通过。已修复英文用户页在 320 像素宽时的横向溢出并复测。表格可在栏内横向滚动，页面无额外横向溢出。

`verifyPanelControls` 验证拖动、键盘调整、换边、重载恢复、复位、折叠、收藏、窄屏章节跳转及返回列表后重新打开同一项。`verifyNavigationModes` 验证字典页切换五种全站导航后保持搜索与选中项。另在组件示例中复测 RTL 键盘方向、标题固定和顶部渐隐复位。

**工程检查**　`npm run docs:generate`、`npm run typecheck`、`node --test --test-reporter=spec tests/appearance/*.test.mjs`（100 项，含[布局测试](tests/appearance/page-layout.test.mjs)）、`node tests/appearance/catalog-docs.mjs`（125 份文档、228 个示例模块）、`node tests/appearance/standalone.mjs --tables --ant` 和 `npm run build`（161 个静态页面）均通过。

**范围**　两个页面使用本地示例数据，收藏仅在当前页面内生效。未接入真实业务接口或实现用户、字典的增删改，表单与树形交互按后续里程碑推进。M8 迁移尚未启动。4～6 人天为原估算，未统计实际人天。

<a id="form-record"></a>

### 9.5 M7.4 企业表单验收记录 · 2026-12-30

**交付范围**　[字典管理](app/enterprise/dictionaries/page.tsx)的字典项可弹窗新增、抽屉编辑和行内编辑，三个入口共用显示名称、编码、排序值和校验规则。[用户管理](app/enterprise/users/page.tsx)支持弹窗新增、抽屉编辑、只读查看。选择查看者会显示访问到期时间，切换部门归属会更新列表和计数。两个页面共用[业务字段与模拟请求](components/application/enterprise/directory-forms.tsx)。13 个组件均有[本地可运行示例](components/application/docs/catalog-enterprise.tsx)。

| 任务与源码 | 接入约定 |
|---|---|
| C18 [EditableTable](components/application/pro-table/editable-table.tsx) | 沿用 `ProTable` 的数据、列、查询与分页接口。在列上通过 `edit(form)` 指定编辑控件，`getRowId` 返回稳定记录键。一次只编辑一行，切换行和翻页前确认未保存的输入。 |
| C41 [Form](components/application/pro-form/form.tsx) | 以 React Aria Form 管理初始值、注册字段、错误和提交状态。传入 `initialValues`，通过 `form.patch` 更新不可变字段。重置恢复最近加载或成功保存的快照。 |
| C42～C44 [FormField、FormGrid、FormSection](components/application/pro-form/fields.tsx) | 输入框关联标签、必填、帮助和错误。按容器宽度排列 1～4 列，用 `col-span-full` 跨列。折叠后字段保留注册，提交时展开错误所在分组并聚焦首个错误。 |
| C45 [ProForm](components/application/pro-form/pro-form.tsx) | 用 `mode` 区分新建、编辑、只读。更换 `recordKey` 时停止旧请求，`load`、`validate` 和 `onSubmit` 均接收 `AbortSignal`。先校验注册字段，再执行整表校验和保存。 |
| C46、C47、C56 [ModalForm、DrawerForm、FormActions](components/application/pro-form/pro-form.tsx) | 弹窗可切换全屏，抽屉复用独立滚动区和顶部渐隐，操作区固定。保存期间锁定重复提交和关闭。重置后焦点回到表单，关闭后回到触发按钮。 |
| C49 [FormList](components/application/pro-form/fields.tsx) | 通过 `getKey` 获取持久行键。错误名使用 `contacts.<id>` 等稳定路径，将受影响的路径传给 `patch` 的第二个参数，增删时保留其他行的错误。 |
| C52 [TagInput](components/base/tag-input/tag-input.tsx) | 支持回车、粘贴、中英文分隔符、退格与逐个移除。去除首尾空格，忽略大小写去重，重复和超量时给出提示。 |
| C53 [CheckCard](components/base/check-card/check-card.tsx) | 单选传字符串，多选传 `multiple` 和字符串数组。独立卡片传布尔值。使用 React Aria 的单选和复选控件处理焦点、键盘与表单。 |
| C55 [DateTimePicker](components/base/date-picker/date-time-picker.tsx) | 传 UTC ISO 时间戳或 `null`，指定 IANA 时区及 12/24 小时制。清空返回 `null`。夏令时导致的不存在或有歧义的时间需要重新选择。 |

**保存与退出**　校验和保存可返回 `{ fields: { email: "邮箱已被使用" }, message: "请检查输入" }`，支持只传字段错误或表单错误。失败保留输入，成功才执行 `onSaved` 更新宿主。取消、关闭、Esc 和示例内切换记录会检查草稿。宿主主动换页或切换记录时，通过 `guardRef.current.requestLeave(action)` 包裹跳转动作。浏览器刷新或离开文档使用原生未保存提示，组件不依赖路由库。

**浏览器验收**　使用 ego-lite 运行[表单回归脚本](tests/appearance/pro-form.mjs)。在默认中文、桌面宽度下调用 `verifyOverlay(page, origin, false)` 和 `verifyOverlay(page, origin, true)`。弹窗与抽屉各覆盖 BoardUI、Ant、Semi × 浅深色 × 中英文 × 1440、1024、768、390、320 像素宽，高度 844 像素，共 120 组。检查了草稿与角色联动、弹层边界、固定标题和操作区、滚动渐隐、确认退出与焦点恢复。修复了缩窄后详情区隐藏和重置后焦点丢失。另复跑[布局脚本](tests/appearance/page-layout.mjs)的两页 120 组检查、分栏交互与五种导航。

`verifyRow` 验证排序值与重复编码报错、保存回显和取消恢复。`verifySubmission` 验证名称查重、联动必填、连续回车仅提交一次、首次模拟失败保留草稿及重试成功。另实测新建与只读查看、弹窗全屏、慢请求 A 晚于 B 返回、动态行错误归属、粘贴标签去重、卡片键盘选择、上海与 UTC 时区切换、分钟调整和清空。13 个组件预览在桌面和 320 像素下均可访问。

**工程检查**　`npm run typecheck`、`node --test --test-reporter=spec tests/appearance/*.test.mjs`（107 项，含[表单测试](tests/appearance/pro-form.test.mjs)）、`node tests/appearance/audit.mjs`、`node tests/appearance/catalog-docs.mjs`（138 份文档、242 个示例模块）、`node tests/appearance/standalone.mjs --tables --semi` 和 `npm run build`（174 个静态页面）通过。

**范围**　示例只更新当前页面内存，刷新后恢复，未接入真实用户、权限或字典接口。树形选择与组织权限仍在 M7.5、M7.6，M8 迁移未启动。6～9 人天为原估算，未统计实际人天。

<a id="tree-record"></a>

### 9.6 M7.5 树表与树选择验收记录 · 2026-12-30

**体验路径**　在企业管理的 `/enterprise/departments` 选择“编辑”变更上级、检索负责人或勾选协作部门。在 `/enterprise/menus` 选择“添加子项”建立目录、页面或操作。两页复用 [TreeTable 与企业表单](components/application/enterprise/hierarchy-management.tsx)，新增使用弹窗，编辑使用抽屉。输入与变更只保留在当前示例页，刷新后恢复。菜单数据与站点导航配置分离。

| 编号与源码 | 用法和边界 |
|---|---|
| C17 [TreeTable](components/application/pro-table/tree-table.tsx) | `nodes` 接收扁平记录，`id` 为唯一非空字符串，`parentId` 为空或父级缺失时作为根。拒绝重复键和循环引用。传 `expandedKeys` 和 `onExpandedChange` 受控展开，或用 `defaultExpandedKeys` 初始化。默认收起，支持全部展开与收起。筛选条件变化时更新 `filterKey`。本期使用本地完整树，不对可见行分页或做虚拟化。 |
| C54 [IconPicker](components/base/icon-picker/icon-picker.tsx) | 宿主按需传图标组件、稳定键、标签、分类与可选关键词。支持分类过滤、检索、预览和清空。未知图标保留原键并显示问号。 |
| C57 [TreeView](components/base/tree-view/tree-view.tsx) | 保留原有嵌套用法。传 `nodes` 启用[树数据模型](components/base/tree-view/model.ts)，`query` 只筛选可见路径，清空后恢复原展开状态。传 `checkedKeys` 和 `onCheckedChange` 启用复选，`isReadOnly` 阻止变更。 |
| C58、C59 [TreeSelect、MultiTreeSelect](components/base/tree-select/tree-select.tsx) | 传 `value` 和 `onChange`。单选为键或 `null`，多选为键数组，过多标签收纳。多选默认独立，`cascade` 开启联动。半选按整棵树计算，联动跳过禁用分支，搜索与展开不会发出勾选事件。禁用原因由 `disabledReason` 提供。 |
| C60 [AsyncSelect](components/base/combobox/async-select.tsx) | `value` 是完整选项或 `null`，可回显未加载页的标签。`loadOptions({ query, page, signal })` 从第 1 页开始，返回 `{ items, hasMore }`。默认防抖 180 毫秒，按键去重，查询或 `sourceKey` 变化后取消旧请求并忽略迟到结果。输入 `error` 可在组件页模拟失败，按 Enter 重试。 |
| C101 [DictTag](components/base/feedback/dict-tag.tsx) | 按值和类型精确匹配 `entries`，支持文字、图标与语义色。保留 `0` 和 `false`，未知值显示原值，空值使用 `empty` 或破折号。 |

**操作与校验**　树表展开按钮支持左右方向键。树选择可用方向键移动焦点、空格勾选，Esc 退出并回到触发按钮。部门上级排除自身和后代。已有子项的菜单不能直接改变类型，操作只能挂在页面下，切换类型会清除不适用的上级、图标和路径。保存时检查重复编码、重复路径和非法上级。规则集中在[示例模型](components/application/enterprise/hierarchy-model.ts)。

**浏览器复测**　在本机 `http://127.0.0.1:3194` 使用 ego-lite。用 [verifyHierarchy](tests/appearance/trees.mjs) 分别传入 `departments` 与 `menus`，每页 3 套风格（BoardUI、Ant、Semi）× 2 种明暗模式 × 2 种语言（中英）× 5 档宽度（1440、1024、768、390、320），合计 120 个布局组合通过。每种风格、模式、语言组合检查全部收起、查询路径、清空恢复与全部展开。另在 1024 × 600 下验证展开与折叠保留滚动位置，变更查询后回顶。

实测部门改上级、负责人检索保存、协作部门选择、菜单类型联动、缺少所属页面报错和新增操作。组件目录验证 7 个组件与 2 个模板，6 个新增组件在 320 像素下无预览溢出。验证半选、只读、空格勾选、方向键、Esc 焦点恢复、异步分页回显和失败重试、图标分类与未知值回退。320 × 640 下切换全部 12 种风格、模式和语言组合，图标弹层与草稿保持，滚动渐隐随滚动出现，回顶消失。检查了 DOM 行层级和展开属性，未做真实读屏软件或 RTL 全量回归。

**自动检查**　`npm run typecheck`、`node tests/appearance/audit.mjs`、`node --test --test-reporter=spec tests/appearance/*.test.mjs`（115 项通过，含 [8 项 M7.5 测试](tests/appearance/trees.test.mjs)）、`node tests/appearance/standalone.mjs --tables --ant`、`npm run build`（184 个静态页面）和 `node tests/appearance/catalog-docs.mjs`（146 份文档、251 个示例模块）均通过。

**交付边界**　异步示例使用本地模拟数据，授权、真实接口和持久化由宿主接入。组件不依赖演示站路由或模拟账号。5～8 人天为原估算，未统计实际人天。

<a id="organization-record"></a>

### 9.7 M7.6 组织与权限验收记录 · 2026-12-30

**体验路径**　在 `/enterprise/roles` 打开[角色管理](components/application/enterprise/role-management.tsx)。从“用户审核员”进入“权限”，搜索 `admin.users.edit`，直接保存后仍只有一个菜单按钮获权。在“分配成员”里按部门或列表分配用户，再从“分配角色”按账号核对同一份成员数据。“系统审计员”用于复测只读和历史授权。

| 编号与源码 | 接入要点 |
|---|---|
| C61、C62 [Transfer、TreeTransfer](components/application/organization/transfer.tsx) | 由宿主传 `items`、`value` 和 `onChange`。两侧独立筛选与计数，移动仅处理当前检索结果中的可操作勾选项。树视图用 `groupId` 关联 `groups`，分组键和成员键应全局唯一。组节点仅导航，切换视图保留已分配成员。 |
| C63、C64 [EntityPicker、UserPicker](components/application/organization/entity-picker.tsx) | `getKey` 和 `getLabel` 映射记录，`renderItem` 自定义行，缺失记录回显原键。单选值为字符串或 `null`，多选传 `multiple` 和数组。用户支持姓名、部门和账号检索，`match` 可以注入拼音等匹配规则。 |
| C65、C66 [DepartmentPicker、RolePicker](components/application/organization/entity-picker.tsx) | `rootKeys` 省略时开放完整部门树，空数组不提供可选范围。角色复用现有单选、多选和只读标签，在成员邀请与行内角色选择中沿用原业务回调。 |
| C67 [PermissionTree](components/application/organization/permissions.tsx) | 菜单和按钮各有稳定键。`value` 只包含实际授权，半选通过[模型](components/application/organization/model.ts)计算。默认点击分支联动后代，设 `cascade={false}` 可独立勾选，`resolveChange` 可定制单次节点操作。全选作用于整个可授予集合，筛选不改变授权。 |
| C68 [PermissionPicker](components/application/organization/permissions.tsx) | 按组名、权限名和键检索，组内全选只处理可见可授予项，保留其他组、隐藏和禁选的已有值。宿主提供禁选原因，`isReadOnly` 允许检索但禁止修改。 |
| C69 [DataScopePicker](components/application/organization/permissions.tsx) | `null` 表示未配置，`{ mode: "inherit" }` 表示跟随上级。宿主通过 `options` 定义模式，含 `chooseDepartments` 的选项返回部门键数组。离开指定部门模式时清除该数组。示例在保存时要求至少一个部门。 |
| C99、C100 [UserDisplay、UserPreviewCard](components/application/organization/user-display.tsx) | 头像缺失时回退到姓名首字母或账号。悬停或键盘聚焦可查看详情，Esc 关闭。`isOpen`、`onOpenChange` 和 `loading` 支持宿主控制。已接入团队成员和用户管理。 |

**验证范围**　使用 ego-lite 访问本机演示站。调用 [verifyRoleLayout](tests/appearance/organization.mjs)，依次传入 `permissions` 与 `members`。两个弹窗 × BoardUI、Ant、Semi × 明暗 × 中英文 × 1440、1024、768、390、320 像素，共 120 个组合通过。检查横向溢出、保存按钮可达性、查询保留、原有成员、按钮授权、半选与继承。成员列表在三套风格、明暗和中英文的 12 个组合下均验证滚动渐隐和回顶复位。

实测双向穿梭、跨搜索与视图切换、按用户分配角色、切换用户时保护草稿、指定部门必填、分组权限筛选和保存、只读与禁选、拼音匹配、用户卡悬停和键盘打开及 Esc 关闭。已修复筛选框回车误提交，纳入双弹窗回归。11 个组件均检查桌面与 320 像素预览，另检查角色管理模板。未做真实读屏软件和 RTL 全量复测。

**自动检查**　`npm run typecheck`、`node tests/appearance/audit.mjs`、`node --test --test-reporter=spec tests/appearance/*.test.mjs`（125 项通过，含 [10 项 M7.6 测试](tests/appearance/organization.test.mjs)）、`node tests/appearance/standalone.mjs --tables --ant`、`npm run build`（197 个静态页面）、`node tests/appearance/catalog-docs.mjs`（158 份文档、263 个示例模块）均通过。

**交付边界**　[示例角色](components/application/enterprise/roles.ts)仅保存在当前页面内存，刷新恢复。实际授权校验、继承计算、组织隔离及持久化由宿主与服务端负责。未接入真实用户或密钥接口，未迁移 ArcBase。5～8 人天为原估算，未统计实际人天。

<a id="workspace-record"></a>

### 9.8 M7.7 全局工作区验收记录 · 2026-12-30

**体验路径**　从“企业管理 → 全局工作区”打开 [工作区示例](components/application/enterprise/workspace.tsx)（`/enterprise/workspace`）。在“角色管理”填写页面备注，尝试刷新、关闭、切换组织或返回仪表盘。取消后原标签和草稿可继续使用。保存备注后切换至“区域分部”，“用户审核员”收藏会变为不可用。选择“离线分部”模拟失败。锁屏演示解锁码为 `2468`。

| 编号与源码 | 接入要点 |
|---|---|
| C70 [AppShell](components/application/workspace/app-shell.tsx) | 从工作区目录直接引入。`brand`、`headerActions`、`notifications`、`account`、`breadcrumb`、`tabs`、`progress` 和内容均由宿主组合。演示站旧入口保留原调用方式。 |
| C71 [NavigationLayout](components/application/dashboard/navigation-layout.tsx) | `groups` 提供同一棵菜单树，`selectedKey` 控制当前页，`null` 表示没有活动页。五种布局共享原生侧栏，小于 600 像素切到抽屉。宿主拦截跳转时 `onSelect` 返回 `true`。[NavigationHost](components/foundations/navigation/navigation-host.tsx) 可注入路径、链接与设置弹窗，默认使用普通链接。 |
| C77、C78 [WorkspaceTabs、TabSwitcher](components/application/workspace/workspace-tabs.tsx) | 向宿主发送 `onAction`。[状态模型](components/application/workspace/model.ts)计算新标签集合，宿主确认后提交。固定项保留在前，拖动或 Alt + 左右方向键在同一区域排序。方向键、Home、End 切换，Delete 关闭。溢出时可检索并按回车定位。全屏只隐藏工作区导航和顶栏。 |
| C79、C80 [FavoriteMenus、OrganizationSwitcher](components/application/workspace/workspace-actions.tsx) | 收藏只存键，从当前菜单取名称，不可访问项禁用并可移除。组织选择受控，等待期间禁止重复提交，成功才切换数据和重建标签。 |
| C81 [Breadcrumb](components/base/breadcrumb/breadcrumb.tsx) | `path` 支持稳定键、图标、链接和回调，`renderLink` 适配宿主路由。末项为当前页，超过 `maxItems` 收纳中间路径。兼容原有子组件写法。 |
| C82 [NavigationProgress](components/application/workspace/workspace-actions.tsx) | 使用递增请求编号。`navigationState` 只接收当前请求首次结束事件，丢弃旧请求的迟到结果。 |
| C83 [PreferenceDrawer](components/application/workspace/preferences.tsx) | `onPreview` 即时预览布局、密度、标签、面包屑和收藏。取消或 Esc 回滚，重置后仍需保存。示例按演示用户和组织将偏好存入本地浏览器。 |
| C84 [LockScreen](components/application/workspace/lock-screen.tsx) | `locked` 由外部控制。`onUnlock(input, signal)` 交给宿主验证，失败清空输入并提示重试，卸载时取消等待。仅验证成功才调用 `onUnlocked`。 |

**浏览器验收**　在本地 ego-lite 运行[工作区回归](tests/appearance/enterprise-workspace.mjs)。`verifyEnterpriseWorkspace` 覆盖五种布局 × BoardUI、Ant、Semi × 明暗 × 中英文 × 1440、1024、768、390、320 像素，共 300 组，检查视口溢出、导航模式、当前标签、标题、表格及进度收尾。`verifyWorkspaceScroll` 在 320 像素检查 12 组渐隐和回顶复位。`verifyWorkspaceActions` 覆盖拖动、键盘、检索定位、固定和批量关闭、全屏、取消与确认丢弃、组织失败回退、失效收藏、预览重置、解锁失败重试及移动端菜单。另逐一点击五种布局，检查标题、标签和面包屑同步，检查收纳路径链接、8 个独立示例的桌面与 320 像素预览及工作区模板。未做真实读屏软件和 RTL 全量复测。

**自动检查**　类型检查、样式审计、全部 130 项自动化测试（含 [5 项 M7.7 测试](tests/appearance/enterprise-workspace.test.mjs)）、独立项目 `--tables --ant` 构建、生产构建（207 个静态页面）和文档检查（167 份文档、273 个示例模块）通过。

**交付边界**　工作区作为独立组合示例接入全站导航。旧页面仍使用原框架。收藏和按组织保存的页面备注仅在当前示例内存中保留，刷新后恢复初始数据。示例没有持久化登录或安全隔离能力。生产接入时由宿主负责路由离开守卫、页面缓存、身份与权限校验、锁定状态及服务端会话。未迁移 ArcBase。5～8 人天为原估算，未统计实际人天。

<a id="security-record"></a>

### 9.9 M7.8 认证与安全交互验收记录 · 2026-12-30

**体验路径**　从“企业管理 → 认证与安全”打开[组合示例](components/application/enterprise/security.tsx)（`/enterprise/security`）。使用页面显示的演示账号、密码和示例验证码，不输入真实凭据。分区切换会卸载表单，设备列表在当前页面内保留。点击“重置”可恢复示例设备并清空当前分区。

| 编号与源码 | 接入要点 |
|---|---|
| C50、C51 [PasswordInput、PasswordStrength](components/base/input/password.tsx) | 复用 Input 的受控与非受控输入，默认隐藏。可用 `visible` 和 `onVisibleChange` 接管显隐，`allowReveal={false}` 禁止显示。按场景传 `current-password` 或 `new-password`。强度条按 `rules` 逐项计算，复用到[登录及注册卡片](components/application/auth/auth-card.tsx)和[账户密码预览](components/application/team-settings/account.tsx)。 |
| C102 [SensitiveText](components/application/auth/sensitive.tsx) | 宿主只传 `masked`、稳定的 `resourceKey`、查看权限和受控显隐。允许且显示时才调用 `onReveal(signal)`，返回 `null` 或抛错均显示拒绝。隐藏、换记录或卸载时中止请求并移除临时明文。 |
| C103 [SensitiveInput](components/application/auth/sensitive.tsx) | `value` 与 `onChange` 使用 `keep`、`replace`、`clear` 三种操作。仅替换操作携带新值，切到替换时输入为空。提交前调用 `sensitiveChange(edit, masked)`，空替换或与掩码相等时返回 `null`，宿主需阻止提交。 |
| C104 [SecretDisplay](components/application/auth/sensitive.tsx) | 在受控查看基础上增加 `isOpen`、`onClose` 和默认关闭的 `canCopy`。只在本次查看成功且允许复制时挂载 CopyButton。关闭会请求隐藏并卸载内容，不改动系统剪贴板已有数据。 |
| C106 [SessionClientTag](components/base/feedback/session-client-tag.tsx) | 传入 `device`、`os`、`browser`，可用 `label` 自定义名称。支持网页、桌面、手机、平板和未知设备回退，已用于[在线会话](components/application/enterprise/online-sessions.tsx)。 |
| C113 [LoginForm](components/application/auth/security-forms.tsx) | `defaultAccount` 初始化账号，`methods` 承载其他登录方式。`onSubmit(values, signal)` 成功返回空，失败返回 `{ error }`，遇到冲突返回 `{ conflict }`。拒绝或取消保留输入，成功清空密码和验证码。 |
| C114 [CaptchaInput](components/application/auth/captcha.tsx) | 宿主提供挑战编号、内容、替代说明、过期时间、刷新和加载状态。刷新清空输入，更换挑战时使用新编号。登录提交时再次核对过期时间。 |
| C115 [ExternalLogin](components/application/auth/external-login.tsx) | `providers` 提供入口。`onStart(id, signal)` 返回异步结果，取消或卸载时中止等待，忽略迟到结果。宿主处理真实跳转、回调和取消操作。 |
| C116 [SessionConflictDialog](components/application/auth/sessions.tsx) | 传入设备、选项和 `onConfirm`，选择可用项后才能继续。取消不提交，失败留在弹窗中。演示选择“退出原设备”会移除对应模拟会话，选择“保留两个会话”保持列表不变。 |
| C117 [SessionList](components/application/auth/sessions.tsx) | 宿主管理会话集合。当前设备仅作标识，其他可操作设备经确认后调用 `onSignOut(id)`，失败时保留弹窗并可重试。 |
| C118 [ChangePasswordForm](components/application/auth/security-forms.tsx) | 依次检查必填、外部规则和两次输入一致性。只向宿主提交当前密码和新密码，失败保留输入，成功清空三项并重置显隐。 |

**复测方法**　在本机 ego-lite 打开组合示例。运行[认证与安全回归](tests/appearance/enterprise-security.mjs)中的 `verifySecurityLayout`，检查四个分区在 BoardUI、Ant、Semi × 明暗 × 中英文 × 1440、1024、768、390、320 像素下的布局与登录草稿，共 240 组。`verifyConflictLayout` 另外检查弹窗选择、文案、确认按钮可达性和输入保留，共 60 组。两组均通过。修复了英文企业登录按钮在窄屏下的溢出和切换布局时选中背景短暂越界。

`verifySecurityActions` 已验证密码显隐、验证码错误与过期刷新、冲突取消和确认、外部登录取消与失败重试、退出确认及失败保留、密码不一致和修改成功清理、密钥拒绝查看与关闭清理、保留及替换和清空操作。复制测试在页面内模拟剪贴板写入，未改写本机剪贴板。

**页面复核**　12 个新组件均测试桌面和 320 像素预览，组合模板可打开。登录、注册页各完成三套风格、明暗和双语下的输入保留检查，验证了密码显隐和自动填充用途，修复了登录卡片翻译静态子节点导致的列表键警告。已复查账户密码强度、在线会话终端回退、窄屏外部登录重试按钮和冲突确认被拒后保留原会话。未测试真实密码管理器的填充行为。

**自动检查**　`npm run typecheck`、`node tests/appearance/audit.mjs`、`node --test --test-concurrency=2 --test-reporter=spec tests/appearance/*.test.mjs`（136 项，含 [6 项本期测试](tests/appearance/enterprise-security.test.mjs)）、`node tests/appearance/standalone.mjs --tables --ant`、`npm run build`（221 个静态页面）、`node tests/appearance/catalog-docs.mjs`（180 份文档和 286 个示例模块）。

**交付边界**　只使用虚构数据与模拟异步回调。真实认证、挑战签发及校验、会话撤销、密钥存储、授权和审计由宿主和服务端负责。未接入外部身份提供方，未迁移 ArcBase，未做真实读屏软件和 RTL 全量复测。5～8 人天为原估算，未统计实际人天。

<a id="configuration-record"></a>

### 9.10 M7.9 配置与关联详情验收记录 · 2026-12-30

**体验路径**　从“企业管理 → 配置与关联详情”打开[组合示例](components/application/enterprise/configuration.tsx)（`/enterprise/configuration`）。在系统设置修改工作区名称，勾选“模拟下次保存失败”，保存并重试。MCP 设置默认只读，取消“只读预览”可编辑连接参数。身份策略可验证条件显示和上级继承。“关联记录”打开抽屉，选择有权查看的对象后在弹窗查看详情。演示数据在页面内保存，刷新或点击“重置示例”恢复。

| 编号与源码 | 接入约定 |
|---|---|
| C48 [SchemaForm](components/application/configuration/schema-form.tsx) | 向 `fields` 传递字段描述。支持文本、数字、布尔值、枚举、字符串数组、嵌套对象、敏感输入和自定义渲染，未知类型显示提示。同级名称唯一且不含点，嵌套错误用 `server.address` 等路径。`initialValues` 仅初始化，切换记录更新 `recordKey`。 |
| C108 [DetailPanel](components/application/configuration/details.tsx) | `isOpen` 受控，默认抽屉，`presentation="modal"` 使用弹窗。`groups` 和子内容可组合，加载、失败时隐藏旧内容，重试交给宿主。 |
| C109 [EntityReference](components/application/configuration/details.tsx) | `onOpen` 打开详情，`onNavigate` 接收目标标识。`restricted` 只显示受限提示，宿主只下发可见信息。 |
| C110 [RelationPanel](components/application/configuration/details.tsx) | 按组调用 `load(groupId, signal)`，切组或卸载时取消旧请求。切换对象或权限范围更新 `recordKey`。当前组内筛选，刷新和重试保留关键词，受限记录不参与搜索。 |
| C119 [SettingsLayout](components/application/configuration/settings.tsx) | 复用主从布局、可拖动分栏和渐隐滚动区。`selectedKey` 由宿主控制，可在 `beforeChange` 调用表单离开保护，窄屏可返回列表。 |
| C120～C122 [SettingsSection、SettingRow、SettingsCard](components/application/configuration/settings.tsx) | 分组支持说明和操作，`grouped` 复用原生设置卡片容器。只读行以 `readOnlyValue` 替代可编辑控件。模块入口展示状态，提供 `unavailableReason` 时禁用。 |
| C123 [PolicyEditor](components/application/configuration/policy-editor.tsx) | `value` 只存手动覆盖值。缺省时按上级值、默认值依次取值。条件判断跟随父级有效值，筛选与条件隐藏保留原草稿。重置只删除本组可编辑的覆盖项。 |
| C124 [VersionInfo](components/application/configuration/settings.tsx) | 宿主传入版本、说明、检查中状态和检查结果。没有 `onCheck` 时隐藏检查按钮。 |

**数据边界**　[表单](components/application/pro-form/form.tsx)接收宿主校验和保存回调。失败保留草稿，成功后通过 `toSavedValues` 将敏感编辑恢复为保留原值，再更新重置基准并通知 `onSaved`。敏感字段初始只传脱敏提示和编辑意图。字段隐藏仅影响显示，宿主负责整理实际请求、校验和授权。独立组件使用 BoardUI 样式、React Aria 及语言和方向上下文，不依赖演示路由。

**浏览器验收**　在本机 ego-lite 运行[交互与布局回归](tests/appearance/enterprise-configuration.mjs)。`verifyConfigurationLayout` 覆盖四个模块、关联抽屉、嵌套详情弹窗 × 三套风格 × 明暗 × 中英文 × 1440、1024、768、390、320 像素，共 360 组通过。核对了标题、可见性、溢出、输入和筛选保留。修复了筛选触发器随语言切换消失后，关闭弹窗不能继续用 Escape 关闭抽屉的问题。

`verifyConfigurationActions` 在 BoardUI 浅色、Ant 深色、Semi 浅色均通过。覆盖未保存确认、取消、失败重试、只读、嵌套错误定位、敏感输入清理、策略条件和重置、版本检查、关联分组与空态、受限提示、加载失败及重试、键盘焦点恢复、窄屏返回与滚动渐隐。10 个组件及 1 个组合模板在 1440 和 320 像素均能打开预览。新目录项若在运行中的开发服务返回 404，应先确认文档已生成并重新加载本地开发服务的静态路由列表。

**自动检查**　`npm run typecheck`、`node tests/appearance/audit.mjs`、`node --test --test-concurrency=2 --test-reporter=spec tests/appearance/*.test.mjs`（143 项，含 [7 项本期测试](tests/appearance/enterprise-configuration.test.mjs)）、`node tests/appearance/standalone.mjs --tables --ant`、`npm run build`（233 个静态页面）和 `node tests/appearance/catalog-docs.mjs`（191 份文档、297 个示例模块）均通过。

**交付边界**　全部使用本地虚构数据与异步回调。没有连接真实 MCP、保存生产配置、执行身份策略、下载更新或迁移 ArcBase。没有开展真实读屏软件和全量 RTL 复测。原估算 4～7 人天，未统计实际人天。

<a id="transfer-record"></a>

### 9.11 M7.10 导入与导出验收记录 · 2026-12-30

**体验路径**　在[用户管理](components/application/enterprise/user-file-actions.tsx)（`/enterprise/users`）选定部门，点击“导入”下载模板。填入虚构数据，选择重复项处理方式，点击“开始预检”。可勾选“模拟下次导入失败”验证重试。确认后先展示处理结果，关闭弹窗再刷新列表并清空搜索。搜索某个姓名后点击“导出”，切换 CSV 或 JSON，生成并下载文件。清空搜索可以导出当前部门的全部匹配用户。

| 编号与源码 | 接入约定 |
|---|---|
| C97 [ImportDialog](components/application/data-transfer/import-dialog.tsx) | 用 `isOpen` 和 `onOpenChange` 控制弹窗。`onPreview({ file, strategy }, signal)` 返回逐行状态与待提交数据，或返回文件级错误。换文件、切换重复策略或改变 `scopeKey` 后需重新预检。存在错误或没有变更时不能提交。`onCommit(payload, signal)` 只接收已预检的数据和取消信号，提交中锁定关闭和重复操作，失败可按原结果重试。 |
| C98 [ExportButton](components/application/data-transfer/export-button.tsx) | 提供 `formats`、范围说明 `scope` 与脱敏提示 `notice`。`onExport(format, signal)` 返回文件名和 Blob。支持准备中取消、失败重试和手动下载。切换格式清除旧下载，筛选、数据或权限变化时由宿主更新 `scopeKey`。 |

**示例数据规则**　[用户文件处理](components/application/enterprise/user-files.ts)接受不超过 1 MB、最多 500 条数据的 UTF-8 CSV，表头为 `name,email`。文件内邮箱重复会显示行号并阻止整批提交。已有邮箱默认跳过，选择更新时只改当前范围内用户的姓名。新增用户为普通成员。预检和取消均不修改列表，刷新页面恢复初始数据。

[ProTable](components/application/pro-table/pro-table.tsx) 的 `toolbar` 继续接受普通节点，也能通过回调读取本地分页前的已排序记录。导出包含所有匹配页，只保留姓名、脱敏邮箱、角色和状态，排除备用联系人与安全字段。CSV 对引号、分隔符及公式前缀做转义处理。服务端分页时表格只持有当前页，宿主应根据查询条件重新获取有权导出的数据。

**浏览器验收**　在本机 ego-lite 运行[交互与布局回归](tests/appearance/enterprise-transfer.mjs)。`verifyTransferLayout` 覆盖选择文件、预检错误、预检成功、选择导出格式、可下载 5 种状态，交叉验证 BoardUI、Ant、Semi，明暗模式，中英文以及 1440、1024、768、390、320 像素，共 300 组通过。检查了标题、提示、底部操作可见性和横向溢出。

`verifyTransferActions` 在 BoardUI 浅色、Ant 深色、Semi 浅色均通过。验证模板下载、错误行阻断、焦点转移、换文件和切策略后清除旧预检、Escape 取消、导入与导出失败重试、新增和更新、空结果禁用、取消生成。下载后读取实际文件，筛选 JSON 为 1 条，跨页 CSV 为 30 条，邮箱均已脱敏。[独立示例](components/application/docs/catalog-enterprise.tsx)（`/components/import-dialog`、`/components/export-button`）在 1440 和 320 像素均可打开和关闭，示例使用 TXT 导入和 JSON、TXT 导出。

**自动检查**　`npm run typecheck`、`node tests/appearance/audit.mjs`、`node --test --test-concurrency=2 --test-reporter=spec tests/appearance/*.test.mjs`（151 项，含 [8 项本期测试](tests/appearance/enterprise-transfer.test.mjs)）、`node tests/appearance/standalone.mjs --tables --ant`、`npm run build`（235 个静态页面）和 `node tests/appearance/catalog-docs.mjs`（193 份文档、299 个示例模块）均通过。

**交付边界**　通用组件通过外部回调处理数据，不依赖演示路由。用户管理只在浏览器内操作虚构数据，没有对接真实后台或迁移 ArcBase。生产环境由宿主负责权限、服务端校验、写入幂等、脱敏和审计。未执行真实读屏软件和全量 RTL 复测。原估算 3～5 人天，未统计实际人天。

<a id="files-record"></a>

### 9.12 M7.11 文件管理验收记录 · 2026-12-30

**体验路径**　打开“企业管理 → 文件管理”（`/enterprise/files`）。[组合示例](components/application/enterprise/files.tsx)使用仓库图片和虚构数据。选择“上传文件”后可一次选择或拖入多个文件，单文件上限 8 MB。勾选“模拟下次上传失败”可验证重试。文件保留在当前页面，离开、重置或刷新后清除。示例不向服务器发送文件。

1. 点击文件夹进入下级，使用路径返回。搜索“春花”，选中后切换列表、清空搜索、翻页，选择仍保留。“添加为附件”会将勾选文件加入列表。移除附件仅解除关联，不删除源文件。
2. 点击文件名打开预览，使用更多菜单或右键打开详情。第二页的预算、归档报告和评审记录分别演示不支持预览、访问过期和首次失败后重试。勾选“水印”可同时覆盖浏览区与预览弹窗。
3. 通过图片详情中的“裁剪头像”使用指定图片，也可直接裁剪当前头像。拖动图像或聚焦滑杆后使用方向键调整位置与缩放。取消不写入，保存后更新演示头像，并在当前目录新增可下载的方形 PNG。

| 编号与源码 | 接入约定 |
|---|---|
| C85 [FileUpload](components/base/file-upload/file-upload.tsx) | `multiple` 开启批量选择和拖放。`upload(file, { signal, onProgress })` 逐文件接收任务，进度取 0～100，成功返回 [FileEntry](components/base/file-upload/file-model.ts)。`onUploaded` 将结果交给宿主。保留原单文件动画与 `onUploadComplete` 回调。 |
| C86 [UploadQueue](components/base/file-upload/upload-queue.tsx) | `tasks` 由外部控制。支持取消、失败、重试、完成和移除，校验拒绝的文件需重新选择。重试使用新信号，旧任务即使迟到也不能写入结果。 |
| C87 [FileAttachment](components/application/files/file-items.tsx) | 由宿主提供列表和可用操作。`readOnly` 隐藏移除入口。确认后执行 `onRemove`，异步失败保留弹窗。 |
| C88 [FileTypeIcon](components/base/file-upload/upload-queue.tsx) | 支持显式文件类型或根据扩展名选择图标，未知类型回退到普通文件。 |
| C89～C90 [FileNameCell、FileGridCard](components/application/files/file-items.tsx) | 文件名保留全文提示，按可用宽度截断。缩略图加载失败回退到图标。卡片支持受控选择、更多菜单和右键操作。 |
| C91 [FileBrowser](components/application/files/file-browser.tsx) | 传入具有稳定 `id` 和可选 `parentId` 的记录。`value` 和 `onChange` 可联合控制路径、查询、视图、页码及选中 ID，省略 `value` 时内部管理。搜索当前目录，切换目录清空搜索并返回第一页，跨页保留文件选择。 |
| C92 [FilePreview](components/application/files/preview.tsx) | `load(file, signal)` 可异步获取预览。内置图片和纯文本，其他格式通过 `renderers` 扩展。过期记录不挂载预览器。示例只读取上传文本的前 32,000 字节用于预览，下载保留原文件。 |
| C93 [ImageViewer](components/application/files/preview.tsx) | 支持缩放、旋转、放大后拖动、前后切图。查看器聚焦时可用方向键，预览弹层可用 Escape 关闭。 |
| C94 [FileDetail](components/application/files/file-items.tsx) | 复用详情抽屉，展示文件类型、大小、所有者、修改时间、关联记录及可用操作。 |
| C95 [Watermark](components/application/files/preview.tsx) | 传入简短 `text`，SVG 图案随容器重复且不拦截点击。弹层独立渲染水印。水印只作视觉标识。 |
| C96 [AvatarCropper](components/application/files/avatar-cropper.tsx) | 受控弹窗，默认输出 256 × 256 PNG。通过 `onSave(blob)` 交给宿主，拒绝时保留编辑状态。跨域图片需允许 Canvas 读取。 |

**浏览器验收**　使用本地 ego-lite 运行[文件管理交互与布局检查](tests/appearance/enterprise-files.mjs)。`verifyFileLayout` 覆盖网格、列表、上传、附件、图片预览、头像裁剪 6 种状态 × BoardUI、Ant、Semi × 明暗 × 中英文 × 1440、1024、768、390、320 像素，共 360 组通过。验证标题、横向溢出、面板与底部操作的可见性，并修复了 768 像素英文文件名截断问题。

`verifyFileActions` 在 BoardUI 浅色、Ant 深色、Semi 浅色验证目录、搜索、切换视图和跨页选择，检查附件只读、下载、取消与确认移除、菜单、详情、预览失败重试、授权过期、格式回退、缩放旋转切图、水印和 Escape 退出。每套风格完成 3 个虚构文件上传，包含模拟失败重试、拖放取消后重试和非法格式拒绝。验证裁剪取消不新增文件、键盘缩放改变画面、下载 PNG 文件头和 256 × 256 尺寸。另已复跑 [M7.10 用户导入与导出](tests/appearance/enterprise-transfer.mjs)的预检、取消、重试和两种格式下载。

[独立组件示例](components/application/docs/catalog-enterprise.tsx)与[原上传入口](components/application/docs/catalog-base.tsx)均有本地详情。12 个组件及 1 个组合模板在 1440、320 像素下均无横向溢出。开发热更新期间文件名单元格和文件浏览器详情页首次加载出现按钮样式水合警告，逐个重新加载并操作预览后未复现，未确定触发原因。

**自动检查**　`npm run typecheck`、`node tests/appearance/audit.mjs`、`node --test --test-concurrency=2 --test-reporter=spec tests/appearance/*.test.mjs`（160 项，含 [9 项本期测试](tests/appearance/enterprise-files.test.mjs)）、`node tests/appearance/standalone.mjs --tables --ant`、`npm run build`（248 个静态页面）和 `node tests/appearance/catalog-docs.mjs`（205 份文档、312 个示例模块）均通过。

**交付边界**　不接入真实对象存储、不迁移 ArcBase。宿主应校验实际内容、大小和权限，按需提供临时访问地址，实现取消、持久化、审计及清理。客户端取消会忽略迟到的结果，服务端是否停止处理取决于上传实现。未做真实读屏软件和全量 RTL 复测。原估算 8～12 人天，未统计实际人天。

<a id="analytics-record"></a>

### 9.13 M7.12 数据展示与分析验收记录 · 2026-12-30

**交付范围**　C107、C111、C112、C125～C138 共 17 项。新增 [数据展示与分析](app/enterprise/analytics/page.tsx) 演示和 [18 个本地目录入口](components/application/docs/components-index.ts)。图表和详情组件接收数据及回调，无需引入演示站的路由或页面框架。应用层负责查询、权限判断、日期和业务含义。

| 入口 | 操作与数据范围 |
| --- | --- |
| [分析页](components/application/enterprise/analytics.tsx) · `/enterprise/analytics` | 用同一组[虚构事件](components/application/enterprise/analytics-data.ts)切换登录和操作日志。时间范围、日志类型和慢请求条件决定卡片基数。点击状态卡片联动图表与表格，选择趋势图日期进一步筛选表格，保留整个区间趋势方便比较。 |
| [后台首页](components/application/dashboard/home-dashboard.tsx) · `/dashboard` | 共用指标网格。点击已完成、处理中或待处理定位客户表格，点击客户总数或清除筛选恢复当前周期及其他查询条件下的全部结果。 |
| [文件管理](components/application/enterprise/files.tsx) · `/enterprise/files` | “文件统计”按所有目录汇总文件数、图片数、附件数和不同类型的已知容量，容量环形图跟随演示文件变化。文件夹不计入文件数。 |

| 能力 | 接口及边界 |
| --- | --- |
| C107、C111、C112 [JsonViewer、LogDetail、Timeline](components/application/analytics/records.tsx) | JSON 支持对象、字符串、逐层展开、分批查看更多及复制。折叠不影响复制范围。抽屉复用详情面板，按需展示基本信息、请求、响应和时间线。通过 `maskKeys` 扩展默认日志字段，`copyable={false}` 可关闭复制。 |
| C125～C127 [StatCard、StatGrid、ChartPanel](components/application/analytics/presentation.tsx) | 指标支持 `visible`、变化率、趋势、格式化和点击回调。网格按可用空间排列，加载时可指定占位数。图表容器支持单位、受控时间范围、工具栏和状态。 |
| C128～C130、C136 [LineChart、AreaChart、BarChart、MixedChart](components/application/analytics/series.tsx) | 按系列 ID 读取数据，保留 0 与缺失值的区别。支持图例显隐、单位、数值格式化、分组、堆叠、横向柱形和独立双轴。传入 `onSelect` 可按图中位置或日期按钮查看明细。 |
| C131～C135 [PieChart、HeatmapChart、ScatterChart、SankeyChart、TreemapChart](components/application/analytics/distributions.tsx) | 饼图和环形图无正值时展示空态。热力图区分 0 与无样本，散点展示范围和气泡大小。桑基图用 ID 区分同名节点，校验缺失节点、环路和中间流量。矩形树图按有效叶子权重划分面积，图例补充小区域路径、数值和比例。 |
| C137、C138 [DataBar、ChartState](components/application/analytics/presentation.tsx) | 比例条限制绘制范围，文本保留实际值。图表支持加载、失败重试、空数据和文本摘要。 |

**日志数据边界**　[数据处理](components/application/analytics/model.ts)在渲染和复制前递归匹配字段名，忽略大小写、下划线与连字符。配置脱敏时，无法解析的内容只显示错误提示。通用 JSON 查看器未配置脱敏时可回退显示原文。字段匹配无法识别自由文本内的秘密，时间线及基本信息也由宿主提供。业务接入时仍需在服务端鉴权并先行脱敏。演示仅导出筛选、排序后的事件摘要，覆盖全部匹配页，不含请求和响应体。

**浏览器验收**　用 ego-lite 在本地运行[分析页检查](tests/appearance/enterprise-analytics.mjs)。`verifyAnalyticsLayout` 覆盖 11 种图表视图和日志详情 × BoardUI、Ant、Semi × 明暗 × 中英文 × 1440、1024、768、390、320 像素，共 720 组。检查标题、主要容器可见性、横向溢出和开发错误提示。该计数是布局断言组合数，未做逐像素比对。

`verifyAnalyticsActions` 在 BoardUI 浅色、Ant 深色、Semi 浅色验证切换 7 天与 14 天、登录与操作日志、慢请求、失败状态、模拟错误重试、按日筛选、日志抽屉、时间线、折叠复制和导出。12 月 24 日筛选后从 56 条缩至 9 条，读取下载的 JSON 核对日期、行数和字段。用页面内临时替身验证复制参数，未读写系统剪贴板。

首页点击已完成后客户由 270 位缩至 109 位，清除后恢复。文件统计中的 198 B 和 15 B 占比以 `<0.1%` 展示。17 个组件和 1 个组合模板均在 1440、320 像素检查预览与重置。另验证统计卡片悬停读数、点击与 Enter 激活。复测后 SVG 标题水合错误和首页列表键警告均未再出现。

在 390 × 520 像素下检查日志抽屉。三套风格滚动至 0、12、80 像素并回顶时，三层渐隐的不透明度均依次为 0、0.5、1、0。切换风格保留失败事件筛选与记录，Escape 关闭后焦点返回详情按钮。未做屏幕阅读器、完整 RTL 或生产规模压力测试。

复测时先按第 9.2 节运行工程检查，再在专用浏览器页打开 `/enterprise/analytics`。调用 `verifyAnalyticsLayout(page)` 检查布局，切换到待测风格后调用 `verifyAnalyticsActions(page)` 检查交互。脚本会重置本页演示条件，结束时恢复语言和外观偏好。

**工程检查**　类型检查、样式审计、[本期 9 项测试](tests/appearance/enterprise-analytics.test.mjs)在内的全量 169 项测试、独立示例构建、演示站生产构建（267 个静态页面）及 223 份源码文档与 330 个示例模块校验通过。测试使用本地演示数据，未接入真实审计服务、部署或修改 ArcBase。跨页面整体验收保留在 M7.13。

<a id="acceptance-record"></a>

### 9.14 M7.13 综合验收记录 · 2026-12-30

**本地综合验收通过，5/5 项完成。** 以 `82e5414` 为基线，复用 M7.1～M7.12 的 11 个企业示例，覆盖 [C01～C138 的分批记录](#records)中的关键组合。本轮未新增能力编号。演示数据按页面隔离，跨页核对导航和外观，页内核对选择、草稿和筛选。未串接真实业务数据。

#### 浏览器结果与复测入口

Windows、Node 24.13.0、Next 16.4.6、React Aria Components 1.23.0、ego-lite 0.6.6.28。使用 `http://localhost:3194` 的本地开发服务。独立生产预览启动命令被执行策略拒绝，生产产物只做了构建检查。

| 复测入口 | 本次结果 |
|---|---|
| [跨页脚本](tests/appearance/enterprise-journey.mjs) | BoardUI、Ant、Semi 均沿侧栏完成用户详情 → 角色授权 → 文件选择 → 失败日志详情 → 用户管理。方向键进入行操作，Enter 打开，Tab 留在弹层内，Escape 回到原按钮，Space 选中文件。文件与日志各 60 组，核对同一张「春花.webp」、同一事件 ID、10 条失败记录和敏感字段遮罩。 |
| [在线会话](tests/appearance/enterprise.mjs)、[主从页](tests/appearance/page-layout.mjs)、[表单](tests/appearance/pro-form.mjs) | 会话表格、用户列表、字典列表、用户编辑抽屉各 60 组。复查表头、横滚、回顶、第二页首行及草稿，另测分栏、行编辑取消、校验与提交。会话 S-8402 确认框另测 12 组，取消后记录和搜索草稿保留。 |
| [树表](tests/appearance/trees.mjs)、[角色](tests/appearance/organization.mjs)、[认证](tests/appearance/enterprise-security.mjs) | 部门、菜单、角色成员、角色权限、登录冲突各 60 组。检查搜索路径、已选成员、半选祖先与继承范围。另测模拟登录、会话、密码与敏感信息。 |
| [工作区](tests/appearance/enterprise-workspace.mjs)、[配置](tests/appearance/enterprise-configuration.mjs) | 复测组织、标签、草稿、布局预览、锁屏和移动导航。320 像素下工作区三层渐隐另测 12 组。配置页验证保存重试、策略、关联、窄屏返回、焦点和滚动。 |
| [用户导入导出](tests/appearance/enterprise-transfer.mjs)、[文件](tests/appearance/enterprise-files.mjs)、[分析](tests/appearance/enterprise-analytics.mjs) | 用户模板、预检、取消、失败重试、筛选 1 条与全量 30 条导出通过。3 个虚构文件上传、附件、预览和头像裁剪通过。切换登录与操作日志，按日筛选并核对导出的 9 条记录。 |

上述 11 种状态各测 3 套风格 × 2 种明暗 × 中英文 × 1440、1024、768、390、320 像素，共 **660 组**。视口高度 844 像素，设备像素比 1。会话确认与工作区渐隐另计 24 组。组合数按断言场景计，重复运行不累加。其余交互按表中范围抽测，未逐像素比较。

**阻塞与复测**　直接聚焦表格按钮时曾出现打开超时或关闭后焦点回到行。角色弹窗刚挂载时立即按 Escape 也曾超时。脚本改为先定位行、用方向键进入操作并等待弹层获得焦点和入场结束。三套风格闭环复测通过，增加只读字段及文件名断言后再次通过。未改动组件焦点逻辑。

复测时在本地演示站用专用 ego-browser 页面 `page` 打开 `/enterprise/users`，保留默认示例数据。以下示例按当前仓库路径编写。脚本退出时还原外观、语言并解除视口模拟。

~~~js
const { verifyEnterpriseJourney } = await import("file:///D:/boardui/tests/appearance/enterprise-journey.mjs");
console.log(await verifyEnterpriseJourney(page));
~~~

#### 工程与目录

~~~sh
npm run typecheck
node --test "tests/appearance/*.test.mjs"
node tests/appearance/audit.mjs
node tests/appearance/standalone.mjs --tables --semi
npm run build
node tests/appearance/catalog-docs.mjs
~~~

- 类型和样式审计通过，169 项行为测试通过，零跳过。Semi 独立项目构建通过，复用本机依赖。演示站生产构建生成 267 个静态页面。
- [目录检查](tests/appearance/catalog-docs.mjs)核对 223 份源码文档，编译 330 个示例模块。106 个企业目录项的主实现中，原有 754 条属性记录缺少 675 条说明。[生成器](scripts/catalog-docs.mjs)保留已有注释，按组件和属性名[补充双语说明](scripts/enterprise-props.mjs)。计入变体后 767 条属性记录均通过类型、必填标记和双语说明校验。浏览器抽查 FileBrowser、PreferenceDrawer、QueryFilter、ProTable、LogDetail、PermissionTree 的 64 条属性，逐项比对中英文，并用页内替身核对复制内容，未写系统剪贴板。
- 从公开实现追踪到 143 个本地文件和 9 个已声明的外部包，未引入演示站页面、目录、示例数据目录或站点外壳。具体组件可用 [dependencies](tests/appearance/inventory.mjs) 按入口列出依赖。宿主还需引入样式并配置 DirectionProvider，参见[独立项目](tests/appearance/standalone.mjs)。未逐组件创建独立安装环境。

#### 投入、限制与 M8 交接

M7.1～M7.12 从 `69d0541` 到 `82e5414` 共 11 次实现提交，涉及 175 个文件。本轮从检查基线到最终构建约 15 分钟（09:10～09:25 UTC），包含自动化等待。历史记录未统计人工人天或业务代码复用率，无法据此校准 65～102 人天的 M7 预算。M7.13 原估算 4～6 人天。

**未发现阻断 M7 本地示例的遗留问题。** 未做全量 RTL、真实读屏、生产规模压测或真实接口联调。M8 尚未启动，迁移前需确认以下事项。

1. 以 ArcBase 当前路由复核 16 个基础页面、平台与插件边界。明确标签缓存、未保存保护、登录续期和组织切换时的偏好隔离。
2. 对照服务端契约核实继承权限、批量选择、分页排序、导入幂等、导出脱敏及审计范围，约定取消与失败重试的处理方式。
3. 确认文件存储、预览授权与解析器，约定业务数据量、性能基线、验收账号及隔离环境。分别记录迁移验证与发布审批。

#### 表格功能复查 · 2026-12-30

综合验收后按菜单管理反馈复查。原来的 S05 验证了偏好保留，未逐格验证最终底色和实际列宽。本次补测并修正以下问题。

| 操作 | 复查和处理 |
|---|---|
| 菜单管理 → 表格设置 → 斑马纹 | 原开关能保存，浅色下奇偶行灰度为 255、247。调整后为 255、238。按当前可见行交替，展开收起后固定列与其余列同色。开关默认值不变。 |
| 选中或悬停在偶数行 | 旧斑马纹样式覆盖了选中和悬停底色。现在选中优先，其次悬停，移开指针恢复原行色。 |
| 上移和下移 | 旧设置面板允许跨固定列边界移动，表格仍把固定列放在前面。两处现按同一顺序展示，固定列和普通列分别移动，跨组需先调整固定状态。 |
| 拖动或按方向键调宽 | 菜单编码列原读数为 194，实际宽 390 像素，按键后读数变为 202，实际宽度未变。现在按左键后实际宽度与读数都为 382，刷新保留，再拖动 32 像素为 350，双击恢复为 390。手动调宽的列保留指定宽度，剩余空间由自动列分配。 |

在本地开发服务的专用 ego-lite 页面运行以下检查。使用默认中文和虚构示例数据。

- [表格设置](tests/appearance/table-settings.mjs) 的 `verifyTableSettings(page, origin)` 在 BoardUI、Ant、Semi × 明暗 × 中英文下检查菜单树表的底色与边框，以及高级表格的选中和悬停，各 12 组。另测列显隐、顺序、固定、紧凑密度、刷新、恢复默认和列宽。底色检查先将鼠标移出表体，避免把悬停色当成条纹。
- [菜单操作](tests/appearance/trees.mjs) 的 `verifyMenuActions(page, origin)` 检查状态筛选与父级路径、停用行及操作节点的新增下级限制、新增目录和页面、重复编码和路径、取消编辑与保存停用。
- 1440 像素宽度下分别切换在线会话、字典、用户、部门、菜单、角色、工作区、日志的斑马纹。关闭、开启、再次关闭后逐格比对当前页的 58 行数据，8 个页面均通过。
- [目录检查](tests/appearance/catalog.mjs) 分批检查 223 个本地详情入口的预览内容、文档、链接和横向溢出。文件上传页的链接按实际设计核对本地文件管理入口。此项不涵盖每个变体的全部交互。
- 另复测菜单、部门和在线会话各 60 组视口、筛选或滚动检查。全量 171 项测试、类型检查、样式审计、Ant 独立项目、演示站生产构建（267 个静态页面）及 223 份文档和 330 个示例模块校验通过。

#### 组件交互复查 · 2026-12-30

在本地 ego-lite 中分批检查 192 个直接展示组件的详情页，另按实际页面操作 31 个模板和日历入口对应的场景。静态展示项检查内容和变体。可交互示例检查操作后的值、数量、详情、文件内容或页面跳转。没有穷举每个变体在所有语言、风格和视口下的组合。

| 场景 | 实际核对结果 |
|---|---|
| 按钮、表单和认证 | 保存有反馈，删除后可撤销，重做恢复版本。加载详情在两条记录间切换后保留已保存值。验证注册密码不一致、忘记密码、演示验证码重发和登录结果。 |
| 客户表格和虚拟表格 | 编辑后重开详情核对姓名、购买状态和金额。复制后客户数从 48 变为 49，取消删除仍为 49，确认后回到 48。核对归档与还原、下载发票文本。虚拟表格先筛选出 500 行，再搜索剩余 1 行。 |
| 通知与支持 | 回复后重开会话，重试前后检查日志。解析两次备份，核对回复、重试结果和未读标记。新建支持工单，检查类别与诊断信息，回复、解决后重新打开。 |
| 聊天与附件 | 首页演示模式从 TXT 和 Markdown 导入草稿，拒绝不合规文件时保留已有内容。检查中文快捷提问、预设回复、停止生成、历史切换和导出文件。单文件上传在拒绝后重新选择合法文件，进度和完成状态正常。 |
| 设置与企业页面 | 修改个人姓名后通过侧栏进入团队页核对同步结果。查找成员、改角色、模拟邀请。另按页面验证会话、用户、角色、部门、菜单、字典、工作区、安全、配置、文件与分析操作。 |

在使用中文的本地演示站专用标签页中运行 [verifyCatalogActions(page)](tests/appearance/catalog-actions.mjs)，可复查按钮、按钮组、客户表格、通知中心、认证卡片和虚拟表格。下载检查读取临时文件内容。全量 172 项测试、类型检查、样式审计、223 份源码文档和 330 个示例模块校验通过，生产构建生成 267 个静态页面。

使用虚构数据，未接入正式账号、邮件、模型或业务服务。复制与打印示例通过替身检查调用参数或触发结果，未改写系统剪贴板或提交打印作业。外部生成式示例不在本地验收范围。

#### 全变体跨环境复查 · 2026-12-31

在本地 ego-lite 中按 [变体交互检查说明](tests/appearance/matrix/README.md) 操作 223 个目录条目的 330 个变体（含 31 个页面示例）。每个变体覆盖 BoardUI、Ant、Semi 三种设计风格，浅色和深色，中文和英文，以及 1440、1024、768、390、320 五档 CSS 像素宽度。视口高 844，缩放系数 1，减少动效。

| 检查类别 | 变体数 | 组合数 | 判定依据 |
|---|---:|---:|---|
| 主交互 | 280 | 16,800 | 检查操作后的值、选中状态、文本、弹层、提示或回调参数等变化 |
| 展示 | 47 | 2,820 | 预览有内容，切换源码标签后选中状态和代码区域正常 |
| 禁用 | 3 | 180 | 点击禁用控件不会改变状态，文档标签仍可操作 |

修复窄容器内的省略文本、六位验证码、单日和区间日历溢出，以及取色器弹层横向溢出。基础示例的表单标签、菜单、分页、提示和无障碍名称等跟随语言切换。复测包括悬停显示完整文本、填满验证码、选择日期和区间、分页往返、树节点选择及级联数量、修改十六进制值后检查触发按钮色块。

记录按变体和环境去重，重试以最后一次为准。普通示例通过真实详情组件逐个挂载，页面模板直接挂载。悬停、多选树和取色器使用浏览器指针或键盘，其余通过页面内 DOM 事件触发。每组检查主路径和容器宽度，未穷举所有二级操作或逐像素比对。沿用本地演示数据，隔离打印、复制和外链。未测试外部服务或真机触控。

最终 19,800 个组合均有通过记录，其中 540 项使用浏览器指针或键盘，19,260 项使用页面内 DOM 事件。173 项自动化测试、类型检查、样式审计、223 份文档及 330 个示例模块校验通过。常规构建生成 267 个静态页面，路由清单未包含测试入口。

### 9.15 后续里程碑记录模板

| 记录项 | 后续填写内容 |
|---|---|
| 范围 | 里程碑、组件编号、提交、已交付和暂缓项 |
| 复测 | 环境、命令、结果、用例编号、截图或失败复现步骤 |
| 差异 | 三套风格、两种语言、响应式和无障碍的已知差异 |
| 评估 | 实际人天、复用比例变化、风险、下一阶段估算调整 |
| 结论 | 已通过、未通过或未执行。列出阻塞项与复测条件 |

<a id="budget"></a>

## 10. 工作量与后续迁移

### 10.1 M7 组件库预算

| 阶段 | 内容 | 本阶段人天 | 累计人天 |
|---|---|---:|---:|
| M7.1～M7.5 | 基础、列表、布局、表单、树 | 26～40 | 26～40 |
| M7.6～M7.10 | 权限、工作区、认证、设置、数据交换 | 22～36 | 48～76 |
| M7.11～M7.13 | 文件、数据分析和综合验收 | 17～26 | 65～102 |

估算包含接口设计、TypeScript 类型、实现、文档与示例、三套风格、双语、明暗、响应式、基础无障碍和回归。按已有控件和业务样例可复用、预览引擎外部提供计算。区间为规划判断，未按首批实际开发速度校准。

按工作量均分，1 人约 65～102 个工作日，2 人约 33～51 个工作日，3 人约 22～34 个工作日。多人协作受接口依赖、评审和联调影响，不能直接据此承诺日历周期。实际投入记录见[综合验收](#acceptance-record)。

### 10.2 M8 ArcBase 页面接入预算

> 下表与原先跨仓估算的 47～81 人天均属历史预算。管理台改为从空工程重建，待 M8.2-A 的在线会话和字典两页通过后再按实际投入估算。执行顺序见[现行清单](#m8-tasks)。

M8 独立安排。进入迁移时重新核对注册页面、外部插件范围与业务测试。保留 ArcBase 的数据请求、鉴权、会话、权限判定、审计、偏好隔离和插件生命周期。

| 阶段 | 交付范围 | 人天 |
|---|---|---:|
| M8.1 | 全局布局、导航、主题和登录接入 | 5～8 |
| M8.2 | 16 个基础业务页面替换，保留原操作和数据规则 | 19～32 |
| M8.3 | 平台管理、插件管理和动态业务页面容器接入 | 5～9 |
| M8.4 | 接口、权限和业务交互回归，检查原有操作路径 | 4～7 |
| **M8 合计** | **管理后台前端迁移** | **33～56** |
| **M7 与 M8 合计** | **组件库建设与后台接入** | **98～158** |

M8 预算不包含后端重构、第三方插件独立页面重写、业务新增或生产部署。M7 组件演示站与 M8 业务页面分别核算，首批 11～17 人天已包含在 M7.1～M7.5 中。

<a id="risks"></a>

## 11. 风险、暂缓项与下一步

| 风险 | 需要重新评估的信号 | 建议处理 |
|---|---|---|
| 表格组合复杂度 | 树形、固定列、行编辑、可变行高和虚拟化必须同时开启 | 建立组合测试。只发布已经验证的组合，新增场景单独估算 |
| 权限误映射 | 回显后保存改变原授权，或切换组织后仍显示旧数据 | 对比原始授权集合，增加只读、继承和组织隔离用例 |
| 示例与真实请求差异 | 延迟、取消、局部失败和异常结果无法由组件表达 | 先完善受控接口和模拟用例，M8 再与真实调用核对 |
| 专业文件格式 | 需要自研 Office、PDF、OFD 等解析能力 | 保留可插拔容器，单独评估渲染器、资源消耗和维护成本 |
| 范围增长 | 新页面、插件或临时需求改变组件数量 | 更新基线与受影响编号，明确增加的预算，保留原估算供比较 |

**本期暂缓**　Cascader、StepsForm、可视化表单与页面设计器、审批流程设计器、BPMN 编辑器、富文本编辑器、完整 Excel 编辑器、专业文档解析引擎、Generative UI、主题编辑器、多框架适配工程和多 npm 包拆分。后续出现明确使用场景再单独排期。

**下一步**　以 [M8 现行清单](#m8-tasks)为准，保留[旧交接候选](#legacy-m81)作为历史对照。

<a id="tasks"></a>

## 12. 分项开发清单

[返回进度总览](#progress) · [阶段依赖和工期](#roadmap) · [验收矩阵](#qa)

按里程碑领取任务，点击 C 编号查看第 5 节对应分类的验收要点。任务短标题只用于定位，合并实现多个能力时仍逐项验收。第 8.2 节的通用交付要求适用于每个公开组件。

<a id="tasks-m7-1"></a>

### M7.1 通用基础

按[步骤 1～2](#pilot-steps)统一状态，补齐交互和详情部件。

- [x] [C01](#spec-1) 防止按钮重复提交 · `Button`
- [x] [C02](#spec-1) 组合按钮与分裂按钮 · `ButtonGroup`
- [x] [C03](#spec-1) 收纳次要操作 · `ActionMenu`
- [x] [C04](#spec-1) 支持异步确认与失败重试 · `ConfirmDialog`
- [x] [C05](#spec-1) 统一警告和提示条 · `Alert / Banner`
- [x] [C06](#spec-1) 区分空数据与无搜索结果 · `Empty`
- [x] [C07](#spec-1) 补齐成功、失败和异常页 · `Result`
- [x] [C08](#spec-1) 统一加载状态 · `LoadingState`
- [x] [C09](#spec-1) 提供失败重试入口 · `ErrorState`
- [x] [C10](#spec-1) 反馈复制结果 · `CopyButton`
- [x] [C11](#spec-1) 展示被截断的完整文本 · `EllipsisText`
- [x] [C12](#spec-1) 收纳溢出标签 · `OverflowTagList`
- [x] [C13](#spec-1) 统一状态标签 · `StatusTag`
- [x] [C14](#spec-1) 支持响应式详情布局 · `Descriptions`
- [x] [C105](#spec-8) 统一日期、相对时间和时区显示 · `DateTimeText`

<a id="tasks-m7-2"></a>

### M7.2 管理表格与查询

按[步骤 3～6](#pilot-steps)完成列表、查询、工具栏和试点。树形行和行编辑分别见 [M7.5](#tasks-m7-5) 和 [M7.4](#tasks-m7-4)。

**表格与工具栏**

- [x] [C15](#spec-2) 处理固定表头、固定列和滚动 · `Table`
- [x] [C16](#spec-2) 接入受控数据、查询和分页 · `ProTable`
- [x] [C19](#spec-2) 复用固定行高虚拟滚动 · `VirtualTable`
- [x] [C20](#spec-2) 组合表格工具栏 · `TableToolbar`
- [x] [C21](#spec-2) 配置列显隐、顺序和固定列 · `ColumnSettings`
- [x] [C22](#spec-2) 切换边框、斑马纹和密度 · `TableDisplaySettings`
- [x] [C23](#spec-2) 控制禁选行及跨页选择 · `TableRowSelection`
- [x] [C24](#spec-2) 展示批量操作和选中数 · `BatchActionBar`
- [x] [C25](#spec-2) 收纳行操作并恢复焦点 · `TableActions`
- [x] [C26](#spec-2) 支持总数、页大小和跳页 · `Pagination`
- [x] [C27](#spec-2) 区分本页与全量汇总 · `TableSummary`
- [x] [C28](#spec-2) 支持拖动和键盘调宽 · `ResizableColumn`
- [x] [C29](#spec-2) 保存、恢复和重置表格偏好 · `TablePreference`
- [x] [C30](#spec-2) 复测编辑、粘贴和历史记录 · `DataGrid`

**查询与筛选**

- [x] [C31](#spec-3) 区分条件草稿与已生效查询 · `QueryFilter`
- [x] [C32](#spec-3) 适配三种搜索布局 · `SearchToolbar`
- [x] [C33](#spec-3) 处理中文输入法、回车和清空 · `KeywordInput`
- [x] [C34](#spec-3) 统一单选、多选和全部 · `FilterSelect`
- [x] [C35](#spec-3) 按业务状态筛选 · `StatusSelect`
- [x] [C36](#spec-3) 支持日期范围和快捷区间 · `DateRangeFilter`
- [x] [C37](#spec-3) 校验数值范围和零值 · `NumberRangeFilter`
- [x] [C38](#spec-3) 折叠时保留高级条件 · `AdvancedFilter`
- [x] [C39](#spec-3) 显示并移除已生效条件 · `ActiveFilters`
- [x] [C40](#spec-3) 区分即时查询和手动提交 · `InstantFilter`

**在线会话试点**　按[第 7.3 节](#pilot-cases)的操作和预期结果逐条复测。

- [x] S01 中文关键词、终端筛选与重置
- [x] S02 连续查询，忽略过期结果
- [x] S03 页大小、排序、刷新和服务端分页
- [x] S04 空数据、无匹配、请求失败与重试
- [x] S05 列偏好恢复、重置和用户隔离
- [x] S06 只读权限、键盘操作与焦点恢复
- [x] S07 区分单会话、全部会话和取消
- [x] S08 防止重复提交，失败后重试并修正末页页码
- [x] S09 切换风格、明暗与语言后保留输入及弹窗状态
- [x] S10 窄屏滚动、键盘可达性和回顶遮罩

<a id="tasks-m7-3"></a>

### M7.3 后台页面布局

- [x] [C72](#spec-6) 统一页面标题、工具栏和滚动区域 · `PageContainer`
- [x] [C73](#spec-6) 实现主从切换、折叠和窄屏返回 · `MasterDetailLayout`
- [x] [C74](#spec-6) 支持分隔栏拖动和键盘调整 · `SplitPane`
- [x] [C75](#spec-6) 联动左侧列表、搜索和分页 · `NavListPanel`
- [x] [C76](#spec-6) 同步活动章节与窄屏导航 · `SectionNavigation`

<a id="tasks-m7-4"></a>

### M7.4 企业表单

- [x] [C18](#spec-2) 支持行校验、提交和取消 · `EditableTable`
- [x] [C41](#spec-4) 统一字段注册和提交状态 · `Form`
- [x] [C42](#spec-4) 关联标签、提示与错误 · `FormField`
- [x] [C43](#spec-4) 支持多列、跨列和窄屏 · `FormGrid`
- [x] [C44](#spec-4) 按表单分组定位错误 · `FormSection`
- [x] [C45](#spec-4) 处理异步校验、联动和未保存退出 · `ProForm`
- [x] [C46](#spec-4) 支持弹窗新建与编辑 · `ModalForm`
- [x] [C47](#spec-4) 支持抽屉编辑与固定操作区 · `DrawerForm`
- [x] [C49](#spec-4) 增删字段行并保留正确的错误位置 · `FormList`
- [x] [C52](#spec-4) 支持标签录入、去重与删除 · `TagInput`
- [x] [C53](#spec-4) 支持卡片单选和多选 · `CheckCard`
- [x] [C55](#spec-4) 组合日期、时间与时区 · `DateTimePicker`
- [x] [C56](#spec-4) 复用保存、取消和重置操作 · `FormActions`

<a id="tasks-m7-5"></a>

### M7.5 树表与树选择

- [x] [C17](#spec-2) 支持树形行和批量展开 · `TreeTable`
- [x] [C54](#spec-4) 搜索、选择和清空图标 · `IconPicker`
- [x] [C57](#spec-5) 支持树搜索、半选与只读 · `TreeView`
- [x] [C58](#spec-5) 选择单个树节点 · `TreeSelect`
- [x] [C59](#spec-5) 支持独立与联动多选 · `MultiTreeSelect`
- [x] [C60](#spec-5) 处理远程检索、分页与过期响应 · `AsyncSelect`
- [x] [C101](#spec-8) 按字典映射值和标签 · `DictTag`

<a id="tasks-m7-6"></a>

### M7.6 组织与权限

- [x] [C61](#spec-5) 实现双向穿梭选择 · `Transfer`
- [x] [C62](#spec-5) 通过树分组分配成员 · `TreeTransfer`
- [x] [C63](#spec-5) 按字段映射选择实体 · `EntityPicker`
- [x] [C64](#spec-5) 按账号和部门选择用户 · `UserPicker`
- [x] [C65](#spec-5) 限制可选部门范围 · `DepartmentPicker`
- [x] [C66](#spec-5) 提炼通用角色选择 · `RolePicker`
- [x] [C67](#spec-5) 回显菜单与按钮权限 · `PermissionTree`
- [x] [C68](#spec-5) 按组搜索与汇总权限 · `PermissionPicker`
- [x] [C69](#spec-5) 选择继承或指定数据范围 · `DataScopePicker`
- [x] [C99](#spec-8) 提炼用户身份展示 · `UserDisplay`
- [x] [C100](#spec-8) 支持键盘打开用户预览 · `UserPreviewCard`

<a id="tasks-m7-7"></a>

### M7.7 全局工作区

- [x] [C70](#spec-6) 开放品牌和操作区插槽 · `AppShell`
- [x] [C71](#spec-6) 用一棵菜单树驱动五种布局 · `NavigationLayout`
- [x] [C77](#spec-6) 支持标签固定、排序、刷新和关闭 · `WorkspaceTabs`
- [x] [C78](#spec-6) 定位与切换已打开页面 · `TabSwitcher`
- [x] [C79](#spec-6) 管理菜单收藏 · `FavoriteMenus`
- [x] [C80](#spec-6) 切换企业与工作空间 · `OrganizationSwitcher`
- [x] [C81](#spec-6) 支持外部路径和链接渲染 · `Breadcrumb`
- [x] [C82](#spec-6) 展示导航进度和异常结束 · `NavigationProgress`
- [x] [C83](#spec-6) 预览、保存和重置偏好 · `PreferenceDrawer`
- [x] [C84](#spec-6) 展示锁屏与解锁反馈 · `LockScreen`

<a id="tasks-m7-8"></a>

### M7.8 认证与安全交互

- [x] [C50](#spec-4) 支持密码显隐和自动填充 · `PasswordInput`
- [x] [C51](#spec-4) 逐条反馈密码规则 · `PasswordStrength`
- [x] [C102](#spec-8) 受控查看脱敏信息 · `SensitiveText`
- [x] [C103](#spec-8) 区分保留、替换和清空敏感值 · `SensitiveInput`
- [x] [C104](#spec-8) 控制密钥显示、复制和清理 · `SecretDisplay`
- [x] [C106](#spec-8) 标识设备与终端类型 · `SessionClientTag`
- [x] [C113](#spec-9) 提炼登录表单与错误反馈 · `LoginForm`
- [x] [C114](#spec-9) 刷新与输入验证码 · `CaptchaInput`
- [x] [C115](#spec-9) 接入外部身份登录入口 · `ExternalLogin`
- [x] [C116](#spec-9) 处理会话冲突选择 · `SessionConflictDialog`
- [x] [C117](#spec-9) 展示当前设备并确认退出 · `SessionList`
- [x] [C118](#spec-9) 验证和提交密码修改 · `ChangePasswordForm`

<a id="tasks-m7-9"></a>

### M7.9 配置与关联详情

- [x] [C48](#spec-4) 从配置生成动态字段 · `SchemaForm`
- [x] [C108](#spec-8) 组合弹窗和侧栏详情 · `DetailPanel`
- [x] [C109](#spec-8) 提供对象引用与跳转 · `EntityReference`
- [x] [C110](#spec-8) 按组查看关联记录 · `RelationPanel`
- [x] [C119](#spec-9) 组织设置导航与详情 · `SettingsLayout`
- [x] [C120](#spec-9) 提炼设置分组 · `SettingsSection`
- [x] [C121](#spec-9) 提炼带说明和只读状态的设置行 · `SettingRow`
- [x] [C122](#spec-9) 展示设置模块入口 · `SettingsCard`
- [x] [C123](#spec-9) 配置、继承和重置策略 · `PolicyEditor`
- [x] [C124](#spec-9) 展示版本和更新状态 · `VersionInfo`

<a id="tasks-m7-10"></a>

### M7.10 导入与导出

- [x] [C97](#spec-7) 分开导入预检与正式提交 · `ImportDialog`
- [x] [C98](#spec-7) 支持选择格式、下载和重试 · `ExportButton`

<a id="tasks-m7-11"></a>

### M7.11 文件管理

- [x] [C85](#spec-7) 接收外部上传方法 · `FileUpload`
- [x] [C86](#spec-7) 支持逐文件进度、取消和重试 · `UploadQueue`
- [x] [C87](#spec-7) 管理附件列表与只读操作 · `FileAttachment`
- [x] [C88](#spec-7) 补齐文件类型图标和回退 · `FileTypeIcon`
- [x] [C89](#spec-7) 组合文件名、大小和预览入口 · `FileNameCell`
- [x] [C90](#spec-7) 展示缩略图、选择和菜单 · `FileGridCard`
- [x] [C91](#spec-7) 联动文件夹、列表与网格 · `FileBrowser`
- [x] [C92](#spec-7) 按格式挂载预览器并处理失败 · `FilePreview`
- [x] [C93](#spec-7) 支持缩放、旋转和切换图片 · `ImageViewer`
- [x] [C94](#spec-7) 展示文件元数据和关联信息 · `FileDetail`
- [x] [C95](#spec-7) 为内容和弹层加水印 · `Watermark`
- [x] [C96](#spec-7) 裁剪、预览和导出头像 · `AvatarCropper`

<a id="tasks-m7-12"></a>

### M7.12 数据展示与分析

- [x] [C107](#spec-8) 查看、折叠和复制 JSON · `JsonViewer`
- [x] [C111](#spec-8) 展示脱敏后的日志详情 · `LogDetail`
- [x] [C112](#spec-8) 展示操作时间线 · `Timeline`
- [x] [C125](#spec-10) 支持点击统计指标 · `StatCard`
- [x] [C126](#spec-10) 按视口排列统计卡片 · `StatGrid`
- [x] [C127](#spec-10) 复用图表标题与工具栏 · `ChartPanel`
- [x] [C128](#spec-10) 绘制多系列折线 · `LineChart`
- [x] [C129](#spec-10) 展示面积趋势 · `AreaChart`
- [x] [C130](#spec-10) 支持分组、堆叠与横向柱图 · `BarChart`
- [x] [C131](#spec-10) 处理饼图、环图和零总量 · `PieChart`
- [x] [C132](#spec-10) 区分热力图零值与缺失 · `HeatmapChart`
- [x] [C133](#spec-10) 显示散点、气泡和极值 · `ScatterChart`
- [x] [C134](#spec-10) 处理流向和同名节点 · `SankeyChart`
- [x] [C135](#spec-10) 展示矩形树图与小区域提示 · `TreemapChart`
- [x] [C136](#spec-10) 组合柱线图与不同量纲 · `MixedChart`
- [x] [C137](#spec-10) 展示表格内比例条 · `DataBar`
- [x] [C138](#spec-10) 补齐图表状态和文本摘要 · `ChartState`

<a id="tasks-m7-13"></a>

### M7.13 综合验收

- [x] 按[演示站清单](#examples)串联用户、角色、文件、日志等页面，复核组合操作。
- [x] 复核本地目录、双语文案、属性说明、可复制示例和独立使用依赖。
- [x] 在 BoardUI、Ant、Semi 下复测明暗模式、响应式、键盘操作与切换时的状态保持。
- [x] 核查类型检查、行为测试、构建和浏览器结果，复测并关闭阻塞问题。
- [x] 汇总[验收记录](#records)、实际投入、已知限制和 M8 迁移前需确认的事项。

<a id="m8-tasks"></a>

### M8 现行清单 · FanoQuench UI 与 FanoQuench

M8 单独跟踪，不计入 M7 的 138 项。以平台仓 `docs/plan/fanoquench-rename.md` 和 `docs/plan/arcbase-boardui-tanstack-m8.md` 的实施顺序为准。

- [x] **M8.0-R 旧版基线已冻结。** 见平台仓 `docs/plan/fanoquench-m8-baseline.md`。本地 `@fanoquench/ui@0.1.0-beta.1` 归档 `2639315b` 已核对 9 项公开导出。旧结果不计入新工程验收。
- [x] **M8.1-A 新工程已完成。** 见平台仓 `docs/plan/fanoquench-m81a.md`。新工程采用 TanStack Router，首个阶段仅交付站点状态页。
- [x] **M8.1-B/C 的 UI 包已完成本地验收。** [独立归档](#m8-handoff)开放工作区、五种导航布局、账号与密码输入、下拉选择、分页、树选择。平台从公开入口消费，持有会话、菜单权限和路由。
- [x] 平台本机已验登录、切换企业、草稿保护与工作区。见平台仓 `docs/plan/fanoquench-m81bc.md`。真实托管双入口、第三方身份回调须另验。文件组件的受控远程模式留给文件管理阶段，接入页面前须补验。
- [x] **M8.2-A 组件交接已完成。** [独立归档](#m82a-handoff)补齐会话和字典所需的终端标记、主从布局、文本域与反馈控件。
- [x] 在线会话、字典及后续页面已接入，平台侧独立模式结果见平台仓 `docs/plan/fanoquench-m84-r1.md`。
- [x] **M8.7-B/C** 完成展示站旧名清理与[独立 UI 归档验证](tests/archive/README.md)。本轮只验证组件库消费，平台交付和发行分开安排。
- [x] **M8.8-F** 完善 [CheckCard](components/base/check-card/check-card.tsx) 与 [CheckCard.Group](packages/ui/README.md#checkcard)，保留旧版 `id/label` 选项。展示站 `/components/check-card` 提供图文与封面、操作栏、独立卡片、成员多选、底部操作、尺寸与边框、禁用与加载、表单提交八组演示。通过鼠标、键盘、表单重置和三种风格的窄屏检查。

#### M8.8-G 至 M8.8-O · 企业组件扩展

组件展示站按名称搜索，详情提供可运行示例、双语参数和源码。入口与可选依赖见[组件包说明](packages/ui/README.md#enterprise-tools)。

| 阶段 | 组件与演示 | 验收内容 |
| --- | --- | --- |
| M8.8-G | [级联选择、行内编辑、气泡确认、悬浮信息卡](components/application/docs/catalog-forms.tsx) | 多选、已加载路径搜索、异步子节点、输入校验与取消 |
| M8.8-H | [步骤条及页面、弹窗、抽屉分步表单](components/base/advanced-forms/steps.tsx) | 步骤校验、返回保留草稿、提交前确认 |
| M8.8-I | [高级条件筛选器](components/application/data-tools/filter-builder.tsx) | 嵌套全部或任一条件，按字段类型限制运算符与值 |
| M8.8-J | [自定义视图](components/application/data-tools/saved-views.tsx) | 保存与切换筛选、排序、列偏好和分页大小。演示刷新后重置，持久化由宿主负责 |
| M8.8-K | [通用差异与字段、JSON、文本、权限对比](components/application/data-tools/diff-viewer.tsx) | 增删改、仅看变更及脱敏。比较调用方传入的两份数据 |
| M8.8-L | [拖拽列表与拖拽树](components/base/interactions/sortable.tsx) | 指针与键盘排序、跨层移动、锁定与禁止循环 |
| M8.8-M | [新手引导、悬浮按钮、返回顶部、自适应操作列表](components/application/docs/catalog-interactions.tsx) | 跳过与焦点恢复、滚动联动、操作自动收纳 |
| M8.8-N | [定时表达式、代码与 Markdown 编辑器](components/application/editors) | 五段数字 UTC 预览、三种语言高亮、JSON 格式化和 Markdown 实时预览。独立编辑器入口按需加载 |
| M8.8-O | [状态时间条与迷你趋势图](components/application/metrics) | 悬停、选择、方向键、阈值和缺失数据 |

本轮范围为组件库和演示站。未对接宿主的服务端筛选、审计快照或视图存储，未发布 npm 包。宽度按浏览器模拟验证，未覆盖真机触控。

#### M8.9-A 至 D · 管理台展示与交互

- A　PageContainer 和 DashboardShell 共用标题与自适应间距。标题附加信息用 titleExtra，固定宽和流式布局遵守宿主设置。
- B　ProTable.search 与工具栏同排，允许 title={null}。复用 OverflowList、TableActions、组合按钮和导出触发器。
- C　ProTable 和 TreeTable 通过 responsive 按表格容器宽度切换，低于 640 px 以列表显示。hideBelow 只临时收起次要列，保留已固定列、排序列和操作列，列设置可以恢复。按 ResizeObserver 提供的实际宽度分配整像素列宽。
- D　UserDirectory 支持无分类时隐藏主栏，窄屏可直接打开成员列表。演示中的 29 名用户验证了换页和返回部门。菜单和部门树、角色以及事件列表示例复用同一套表格。

公共包仅提供展示与交互。宿主保留授权、列偏好存储、服务端查询与业务写入。用本地归档联调，未发布 npm。2027-01-01 在 390 px 浏览器视口复验用户、菜单、角色和部门演示，表格宽度均未超出容器。

#### M8.9-E 至 F · 表单与概览

- [x] M8.9-E 个人中心、系统设置和新增用户复用 SettingsRow、SettingsFooter 和 ModalForm。按容器调整说明、字段、日期和上传控件，底部操作关联原表单。
- [x] M8.9-F DashboardMetrics 和 TrendCard 支持紧凑展示，无登录数据时收起空网格。FileBrowser 区分目录为空与条件无匹配，插件目录保留标识和搜索词，QueryFilter 同步外部重置。
- [x] 组件类型检查、构建、消费测试、218 项测试通过。独立后台在 1920、1440、1366、1280、1024 和 390 px 六档验证。未发布 npm 包。

#### M8.9-G · 独立模式布局回归

- [x] EnterpriseTable 使用 ProTable 的窄屏列表并调整默认列宽。组合筛选区在窄屏优先换行。DashboardMetrics 的短指标从 56rem 起可排四列，长文案仍从 58rem 起排四列。
- [x] 公开包构建与消费、类型检查及 218 项测试通过。后台在 30 个页面或状态、七档浏览器视口下按影响范围复验，默认内容区未见横滚。手动列宽和列偏好仍保留。未发布 npm 包。

#### M8.9 收尾 · 外观与导航

- [x] 顶部和混合布局不为关闭的面包屑预留空位。主菜单根据自身可用宽度调整图标、箭头和内边距，保留双列图标和多标签横向浏览。提高暗色辅助文字以及 ChartPanel 单位、日期的可读性。
- [x] 独立后台五种导航、六个页面在暗色、大字号和英文组合下检查五档视口。顶部和混合布局另测 1024 至 1920 px 的十档主菜单宽度。组件构建、消费检查、类型和 218 项测试通过，未发布 npm。

<a id="m82a-handoff"></a>

#### M8.2-A 独立 UI 包交接

2027-01-01 · `@fanoquench/ui@0.1.0-beta.1` · 仅本地打包。新增 `/page-layout`，扩充 `/feedback`、`/input` 和 `/pro-table`。[公开入口与用法](packages/ui/README.md)包含服务端分页示例。组件库沿用现有依赖，未引入登录页、会话操作或示例账号。

1. 使用 Node 24.21.0 执行 `node scripts/build-ui.mjs` 和 `node packages/ui/test.mjs`。创建空目录 `out/m82a-enterprise`，用 npm 11.21.0 执行 `npm pack ./packages/ui --ignore-scripts --pack-destination out/m82a-enterprise`。企业示例组件归档 `out/m82a-enterprise/fanoquench-ui-0.1.0-beta.1.tgz` 的 SHA-256 为 `67a3fc863524018366ac4c279342e0c4677b4e748a66310d22cd34fbbf7d2e9e`。此前的 `e68b3caa`、`ce3e3a69` 为分步联调包。
2. 类型检查、331 个示例编译、814 项双语属性及 181 项单元测试通过。独立临时工程按锁文件离线安装归档，核验 14 个公开入口、207 个构建文件与 React、React DOM 19.3.1 各一个实例。服务端渲染覆盖第 3 页不重复排序或分页、列显隐偏好、空态重试、终端与字典值、文本域和主从布局。
3. 平台按权限和企业范围管理查询、变更与偏好。ProTable 的 `total` 指服务端总数，`data` 只含本页记录。MasterDetailLayout 的 `select` 在窄屏会切换到详情，切换字典前由宿主确认未保存更改。页面交互、授权及双库验收以平台记录为准。

**复用企业示例**　`/page-layout` 新增 PageContainer、NavListPanel、SectionNavigation、ScrollRegion，`/pro-table` 新增 QueryFilter、KeywordInput、FilterSelect 等通用筛选控件。Avatar 从包根和 `/feedback` 导出。AppShell 的 `sidebarBrand` 在展开侧栏和抽屉中展示。独立归档复用展示站作者源与主题样式，区间筛选模块保留在展示站。NavListPanel 收到 `total` 时直接显示远程页，宿主管理搜索提交、记录切换和离开守卫。隔离 jsdom 已验回车、清空、刷新、取消选择以及筛选提交和重置。

**A2 双草稿**　ProForm 通过 `values` 和 `onValuesChange` 接受外部草稿。宿主维护 `initialValues`、`dirty` 和 `saving`，按 `recordKey` 切换当前编辑记录。支持独立页脚按钮、异步校验、字段错误聚焦和自定义操作。受控模式由宿主处理离开确认。原有自管表单保留加载、重置、保存和离开确认。展示站的“保存草稿”示例可在两份记录间切换。已用独立安装的归档在 jsdom 验证外部提交、字段聚焦、切换时中止校验和保存基线，浏览器联验另记。

<a id="m8-handoff"></a>

#### M8.1-B/C 独立 UI 包交接

2027-01-01 · `@fanoquench/ui@0.1.0-beta.1` · 仅在本机打包。新增 `/input`、`/dropdown`、`/select`、`/pagination`，扩充 `/app-shell`。与主入口共享 React、语言、外观和方向上下文。详见[公开入口及受控用法](packages/ui/README.md)。平台按企业、用户与权限管理标签、收藏和偏好。组件只发出操作意图。发生取消或校验失败时，宿主保留当前工作区与草稿。

1. 用 Node 24.21.0 和 Bun 执行 `bun install --frozen-lockfile --ignore-scripts`、`bun run build:ui`、`bun run test:ui` 与 `bun run typecheck`。先建空目录 `out/m81bc-narrow`，再用 npm 11.21.0 执行 `npm pack ./packages/ui --ignore-scripts --pack-destination out/m81bc-narrow`。
2. 窄屏修订包 `out/m81bc-narrow/fanoquench-ui-0.1.0-beta.1.tgz` 的 SHA-256 为 `b7b4cf49d63873bff6c41138c01d2a5488c4ea2b5d81bb2ff6f10ae24c4e18d1`，与平台 `vendor/fanoquench-ui-0.1.0-beta.1-b7b4cf49.tgz` 一致。平台锁文件保留该包的完整性摘要。同版本不同候选须重新核对摘要。
3. 13 个入口和 181 个构建文件通过 ESM 解析、导出一致性、样式和依赖检查。服务端渲染检查覆盖五布局、密码可见性标签、工作区标签、收藏、树选择和分页。工作区、安全、语言、树与组织控件的 32 项测试通过。独立临时工程采用平台锁定的依赖版本离线安装归档，React 和 React DOM 各为 19.3.1 单实例，包入口和渲染检查通过。页面交互与后端验收记录由平台维护。

**窄屏复验**　首轮归档 `9812ab52` 在平台 320px 宽的偏好页出现选中背景溢出。修订包按容器宽度排列五个按钮，窄屏上排三个、下排两个。选中背景由按钮自身绘制，避免跨行切换时沿用上一次计算的位置。标签栏的已打开页面和全屏入口可分别隐藏，默认显示。已复验类型、独立归档安装、五个工作区用例、五种选中状态及入口开关的四种组合。浏览器用例 `verifyEnterpriseWorkspace` 增加 320px 视口、238px 可用宽度的网格行数与边界断言，运行记录与服务端渲染检查分开。

#### 旧混合路线记录

以下勾选与待办均不延续。

- [x] R0 冻结名称、起点和分工后，R1 平台四包、R2 独立 UI 包、M8.0-A/C/D/E 隔离预研并行交接。预研覆盖旧版基线、路由、表单与虚拟化、隔离数据与回退条件。
- [x] R3 与 M8.0-B 最后汇合，仓外生成工程验收通过。M8.0 五项已完成。
- [x] **M8.1 应用框架本地验收通过。** 平台内嵌应用与仓外工程已交接，沿用 UI 候选 `f6f2f2ae`、React Router 7.18.4、UI API 2 和固定插件入口。详见[交接记录](#legacy-m81)。
- [ ] 原 M8.2-A 试点已停止，保留会话和字典对照数据。
- [ ] M8.5 验收插件契约与工具，确定唯一契约版本，再由 M8.3 接入平台管理、企业插件管理、动态资源和受信页面。
- [ ] M8.6 清理旧 SDK 入口、实现与依赖。固定候选后执行 M8.4 双库、页面及插件综合回归，最后由 M8.7 与 R4 联合评审，发行另行决定。

<a id="legacy-m81"></a>

#### 旧混合版 M8.1 交接与验收来源

**平台本地交接**　见平台仓 `docs/plan/fanoquench-progress.md` 的「M8.1 应用框架本地交接」。平台工作树为 `D:/AI/arcbase-worktrees/fanoquench/`，本次内嵌宿主为该目录下的 `artifacts/m81/identity/platform/fanoquench.exe`，SHA-256 为 `d7cb4bb231f9fc26b9a5eaedd7e1cd05e6e450dd01b1e38f0fdf8ba586702f9b`。四包批次为 `3909103b2cd685b4c5144083feb2c4e58e9a8d96191353dad580df77db71278e`。这次通过仅覆盖 M8.1 本地范围，双库全量和正式切换仍待后续验收。

**UI 仓**维护私有展示站 `@fanoquench/ui-site`、独立库 [`@fanoquench/ui`](packages/ui/README.md) 及通用交互、样式、声明和无障碍行为。组件接收状态、数据、文案与回调。宿主通过 `selectedKey`、`onSelect` 和 `collapsed` 控制 [AppShell](components/application/workspace/app-shell.tsx)。已接管带链接的导航时同步返回 `true`，包括等待离开确认的情形。标签由宿主传入 `tabs` 插槽，取消关闭应保留草稿并恢复焦点。

**平台仓**通过 `@fanoquench/admin` 接入登录、路由、业务页和插件容器。React Core 管理会话、权限、查询及用户与企业偏好隔离，Client 和 Go 处理请求与服务端裁决。平台四包为 `@fanoquench/client`、`@fanoquench/admin`、`@fanoquench/go-sdk`、`@fanoquench/create`。单独安装核验过的 UI 归档，保持 React 单实例、基础 CSS 只加载一次。不得将 UI 加进平台四包索引或复制作者源。

以下为本机验收目录。平台计划根目录为 `D:/AI/arcbase-worktrees/fanoquench/docs/plan/`，下表路径相对于 `D:/AI/arcbase-candidates/`。

| 用途 | 目录与证据 |
|---|---|
| UI 当前候选 | `fanoquench-r2-20261231/m8-1-focus/` 下的 `fanoquench-ui-0.1.0-beta.1.tgz`。见 `verified.json`、`diff.json` 和 `ego/2.log` 至 `ego/4.log`。599 ↔ 600 px 双向交接及输入框、确认框保持焦点均通过。平台工作树已核对 117 个文件，见平台仓 `artifacts/m81/verified2.log`。 |
| R3 共用复验 | `fanoquench-coordination-20261231/r3-DrOmGq/` 下的 `inputs.json`、`receipt.json` 记录原 R1 四包与修订 UI。查 `controls.json`、`focus-widths.json`、`login.json` 核对 12 组外观与语言、5 档宽度、焦点及登录入口。此次仓外复验不计入 M8.1 正式应用验收。 |
| 历史对照 | `fanoquench-r2-20261231/final/` 的原包摘要以 `493946dc` 开头。首次 R3 记录位于 `fanoquench-coordination-20261231/r3-50terv/`，断点复现位于 `fanoquench-r2-20261231/m8-1/`，均原样保留。 |

**旧混合版候选 SHA-256** 为 `f6f2f2ae1bcdc7bb17c93aea4255e5d1d52d2502fa11f4138aa890439629accf`。两个本地开发包同名同版本且未发布，须核对完整摘要及 `receipt.json` 中的 `uiIntegrity`。

**访问范围**　上述目录仅供有权限的本机协作者只读查证，未随仓库分发。验收宿主已退出，日志中的地址只作历史记录。复验另用独立目录、临时端口、授权测试账号和隔离数据，不接入既有 8091 服务或正式数据，不覆盖原存档。

[返回进度总览](#progress)
