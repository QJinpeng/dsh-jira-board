# dsh-jira-board

[English](README.md) | 简体中文

DeepSeek Harness（DSH）的 **Jira 面板**：在会话右侧栏打开一个 Jira 标签页，用项目、issue 类型、状态、优先级、经办人和全文搜索过滤 issue，点开一条查看描述、字段与评论，也可直接发表评论、执行状态流转，或把 issue 交给 agent 分析。所有 Jira 请求由宿主进程通过 **Jira Server / Data Center REST API v2** 完成，PAT 只保存在 DSH 凭据存储里。

## 功能

- **右侧栏标签页**：从右侧栏的「添加 / 指南」选择 **Jira** 打开；与会话布局一起保存。
- **连接设置在 DSH 设置面板**：Jira 地址与 PAT 在「设置 → Jira 连接」里填写，面板头部只保留返回与刷新。
- **结构化过滤**（与 Jira 的筛选栏对应）：
  - 项目、Issue 类型、状态、优先级：均为**带搜索的多选下拉框**，选项来自站点元数据；同一时间只展开一个下拉框，搜索时已选项不会丢失。
  - 过滤器排在一行可换行的**胶囊**里，每枚胶囊自带名称与当前值；右侧栏变宽变窄时整行自然重排。默认收起，只显示已生效的条件，点「筛选」展开全部筛选项。
  - 经办人（当前用户 / 全部 / 指定 Jira 用户名）
  - 包含文本（`text ~ "…"`，匹配摘要、描述与评论）
  - 默认「只看未解决」且「指派给当前用户」，按最近更新排序；列表每页 50 条，可继续加载。
  - 列表行展示状态、优先级、影响版本、标签和报告人。
- **高级模式**：切到「高级 JQL」后可以直接粘贴 JQL、现有筛选器 ID（`12345`）或筛选器链接（`.../issues/?filter=12345`）。
- **issue 详情**：字段按固定顺序展示：经办人、报告人、类型、状态、优先级、解决结果、影响版本、修复的版本、模块、标签、严重程度、复现概率、问题描述、缺陷类型、推迟原因、回归详情、备注、到期日、创建日期、计划解组时间。未列出的字段不展示；空值字段整行隐藏；状态、优先级、严重程度用主题色胶囊区分，长文本默认两行并可展开；自定义字段「问题描述」是字段区的一项，标准「描述」仍作为独立区块显示；最近 100 条评论与附件仍保留。
- **写操作**：详情页可发表评论；状态字段会列出该账号可用的工作流流转，选择目标状态并确认即可执行（仅提交流转本身，工作流要求但面板没填的字段会让 Jira 拒绝并显示原因）。
- **富文本渲染**：描述与评论使用 Jira 自己渲染的 HTML，经白名单清洗后显示加粗、颜色、列表、代码、表格、链接等；不执行任何脚本。
- **附件**：详情页按创建时间顺序列出附件，图片直接内联预览；每个附件可勾选，选择文件夹按钮会直接显示所选文件夹名；批量下载到 `<所选文件夹>/<issue key>/`，下载按钮内显示「下载中～ 百分比」进度（浏览器不支持选择文件夹时回退为浏览器默认下载）；下载完成后自动解压 zip / tar / tar.gz 压缩包；附件内容由宿主用 PAT 代理，令牌不会下发到浏览器。
- **分析**：详情页评论下方的「分析」区块可把 issue 交给 agent。提示词会要求 agent 先用 `skill` 工具加载内置的 `jira-issue-analysis` 技能，按技能步骤分析；还可以从已安装 Skill 中额外选择要一并遵循的技能。可以选择一个或多个 Git 源码文件夹并为每个文件夹选择本地分支（分支由宿主只读读取 `.git`），全部就绪后提示词会把源码路径与分支一并交给 agent。需要实时数据时可调用只读工具 `jira_issue`（摘要、描述、评论、附件列表）。支持「在当前会话分析」「新建分析会话（预填提示词）」「复制提示词」。

## 技能与工具

- **内置技能 `jira-issue-analysis`**：宿主启动时通过 `ctx.skills.register` 注册（runtime 层），包含取数、问题分类、影响面、复现、代码定位、修复建议和输出模板；项目或用户目录里的同名技能按 DSH 的优先级覆盖它（项目 > runtime > 用户），方便团队定制。
- **只读工具 `jira_issue`**：参数 `key`（如 `PROJ-123`）和可选的 `comments`（0–50，默认 10）；返回 issue 的摘要、描述、评论与附件列表。不会修改 Jira。
- **写操作**：发表评论；执行该账号可用的工作流流转（仅提交流转本身，工作流要求但面板没填的字段会让 Jira 拒绝并显示原因）。

## 安装

从本地目录安装（开发 / 自用）：

```sh
dsh plugin --profile desktop add /absolute/path/to/dsh-jira-board
```

从 GitHub 或 npm 安装（发布后）：

```sh
dsh plugin --profile desktop add github:QJinpeng/dsh-jira-board
dsh plugin --profile desktop add dsh-jira-board
```

桌面端使用 `desktop` profile；安装后重启 DSH 或刷新页面。

## 兼容性

- 要求 DSH `^0.2.3-alpha.2` 或 `^0.3.0-0`（即 0.2.3-alpha.2 起的 0.2.x，以及 0.3.0 起的 0.3.x；已在 0.3.0-rc.4 上验证）。
- 面板依赖 DSH 的右侧栏标签、会话标题栏插槽、`sessions` / `uiWorkspace` 客户端服务、`connection.fetch` 路由、`tools` 与 `skills` 注册；升级 DSH 前请确认这些接口仍然存在。

## 首次连接

连接设置在 DSH 自己的「设置」面板里，面板本身不再放设置入口：

1. 打开 DSH 的 **设置**（侧栏底部的齿轮，或 `⌘,`），在左侧选择 **Jira 连接**；
2. 填写 **Jira 地址**（例如 `https://jira.example.com`，也可以只写主机名）与 **个人访问令牌（PAT）**，点「保存并连接」；内网站点若走明文 HTTP，请带 `http://` 前缀填写（如 `http://jira.corp.local:8080`），不带协议的地址仍默认按 HTTPS 解析；
3. 回到会话右侧栏，点「添加 / 指南」→ **Jira** 打开面板；面板会自动发现刚保存的连接，之后轮换 PAT 只需回到设置里重新填写。

## 默认过滤器

可以在 profile 的 `cordis.patch.yml` 里给 `dsh-jira-board` 行设置 `defaultJql`。面板打开（或连接成功）时会切到「高级 JQL」模式并直接运行这段查询；留空则使用默认的「指派给当前用户且未解决」查询。

```yaml
- id: dsh-jira-board
  name: "dsh-jira-board"
  config:
    defaultJql: 'issuetype in (standardIssueTypes(), subTaskIssueTypes()) AND status in (Open, "In Progress") AND assignee = currentUser() ORDER BY priority DESC, updated DESC'
```

## 凭据与安全

- PAT 保存在 DSH 凭据存储的 `dsh-jira-board/connection` 记录里，不会回传到浏览器，也不会出现在日志或错误文本中；
- 明文 HTTP 站点需要显式填写 `http://` 前缀，此时 PAT 会以明文在网络上传输，仅建议用于可信的内网环境；能使用 HTTPS 时优先 HTTPS；
- 宿主路由是共享 `/api` 通道上的精确 Fetch 路由（`/api/dsh-jira-board/rpc`），只接受本机所有者请求，并沿用 DSH 的 Host/Origin 校验；
- 不会创建、编辑、删除、分配 issue；只发评论与流转。

## 已知限制

- 只支持 Jira Server / Data Center（REST v2）；Jira Cloud 的 v3 接口不在支持范围。
- 评论按 Jira wiki 标记提交，面板不做富文本预览。
- 过滤器暂不包含「更多」里的字段（如 resolution、sprint 等）；这类查询请用「高级 JQL」。
- 自动解压不支持 zip64 与 tar pax / 长文件名头，遇到这类压缩包会跳过并保留原文件。
- 已打开的标签随会话布局保存在浏览器本地存储中。

## 发布

```sh
npm run build:client
npm publish
```

发布名为 `dsh-jira-board`；也可以在 DSH 插件索引里列出本仓库。仓库：<https://github.com/QJinpeng/dsh-jira-board>。

本仓库最初 fork 自上游 <https://github.com/kikokikoTHU/dsh-my-jira>，现已脱离 fork 网络、独立维护，不再同步上游更新。原作者与上游贡献者的版权声明保留在 `LICENSE` 中。

> **命名说明**：仓库名、npm 包名、插件 id、宿主路由（`/api/dsh-jira-board/*`）与凭据存储键（`dsh-jira-board/connection`）统一为 `dsh-jira-board`。
>
> **从 `dsh-my-jira` 升级**：插件 id 已变，DSH 会把它当成另一个插件——需要卸载旧的那个再装新的，否则右侧栏会同时出现两个面板。凭据存储的作用域也变了，旧的 `dsh-my-jira/connection` 记录不会再被读取，**要在新面板里重新填写一次 Jira 地址与 PAT**。

## 结构

```
shared.js           两个半区共用的名字与路由（包名、路由、技能名）
index.js            宿主半区：注册 /api/dsh-jira-board/rpc 与附件路由，注册 jira_issue 工具和分析技能
lib/jira.js         Jira Server REST v2 客户端与字段映射
lib/rpc.js          面板请求分发、过滤器到 JQL 的组装、分支读取
lib/connection.js   DSH 凭据存储中的站点 + PAT 记录
lib/git.js          宿主端只读读取本地 Git 分支
client/             浏览器半区源码（按职责分模块）
  main.js           入口：注册标签、槽位与 teardown，由 esbuild 打包为 client.js
  panel.js          面板主体：状态、host 读写、列表/详情/评论/流转/分析渲染
  components.js     小组件：字段、状态胶囊、失败提示、加载行、多选弹层
  dictionaries.js   中英字典；styles.js 面板样式表
  host.js           callHost RPC 与取消/错误分类；i18n.js 翻译兜底
  format.js        日期/相对时间/字节/文本截断；sanitize.js HTML 白名单与附件代理
  icons.js          Jira 官方 logo 与方块标记；unzip.js 压缩包解压
client.js           浏览器半区发布物：npm run build:client 的打包产物
build-client.mjs    esbuild 打包脚本（React 保持外部由宿主注入）
cordis.patch.yml    bundle 层：挂载 dsh-jira-board 这一行
test/               Node 内置测试（unzip.test.mjs）
```

浏览器半区按职责拆在 `client/` 下；`client.js` 是 `npm run build:client` 的打包产物，改 `client/` 后重新构建。测试用 `npm test` 运行。
