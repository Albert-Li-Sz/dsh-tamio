<div align="center">

<img src="icon.svg" width="72" alt="dsh-tamio icon"/>

# dsh-tamio

**在 DeepSeek Harness 里使用和管理 Tamio 的 SSH 主机、命令、密钥、端口转发与活动记录。**

**简体中文** | [English](./README.en.md)

[![dsh-plugin](https://img.shields.io/badge/DeepSeek%20Harness-plugin-4f7cff)](https://github.com/topics/dsh-plugin)
[![version](https://img.shields.io/badge/version-0.2.0-0EA5E9)](./package.json)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

</div>

> 一个面向 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的 [Tamio](https://github.com/missuo/tamio) 管理插件：在 DSH 侧边栏打开 Tamio 面板，管理主机、执行命令、保存代码片段与 SSH 密钥、管理端口转发、查看活动记录，以及查看、重启和测试 Tamio 的 MCP 连接。

> [!NOTE]
> 插件通过 Tamio 自己的 MCP 工具和本地 Unix 套接字工作，不修改 DSH 或 Tamio 的安装文件。密码、私钥和口令只写不回显；主机等资源变更和命令执行由 Tamio 原生批准。

## 功能

| 模块 | 你能做什么 |
| --- | --- |
| **服务器** | 搜索和按分组筛选，查看 CPU、内存、根分区与全部磁盘、负载、网络和运行时间；添加、编辑或删除主机；导出当前筛选结果的 SSH 配置 |
| **运行命令** | 在指定主机、分组、标签或全部主机上执行命令；支持 `sudo -n`、单台超时、并发数和任务名；等待 Tamio 批准后展示每台结果 |
| **代码片段** | 保存、编辑、删除并运行片段；可先选择目标再运行，也可把片段填入命令输入框 |
| **SSH 密钥** | 让 Tamio 生成 Ed25519 密钥，或导入已有私钥（可选公钥与口令）；查看、复制与展开公钥；删除身份前提示哪些主机正在使用 |
| **端口转发** | 添加本地或远程转发，启动、停止或删除；显示运行状态与实际映射 |
| **活动记录** | 按主机查看近期活动、步骤与每台输出；登记在 Tamio 之外完成的工作 |
| **MCP 接入** | 查看 MCP 状态、归属、工具数与加载方式；连接、重启与探测测试；在不存在同名服务时按配置注册 `tamio` MCP 服务 |

命令输出和活动内容都有上限，过长时会截断并明确标记。完整操作与返回结构见 [docs/API.md](docs/API.md)。

## 安装

使用下方 `--profile desktop` 命令前，先打开一次 DSH 桌面版以初始化配置，然后完全退出应用。使用 Web 版时，将 `desktop` 换成 `web`。

### 从 GitHub 安装（推荐）

在 DSH 侧边栏打开 **Plugins → Add plugin**，填入：

```text
https://github.com/Albert-Li-Sz/dsh-tamio.git
```

也可以在终端运行以下命令。

```bash
dsh plugin --profile desktop add github:Albert-Li-Sz/dsh-tamio
```

安装后确认插件包和 `tamio` 行已启用。如果侧边栏没有立刻出现 **Tamio**，刷新页面或重启 DSH。

上面的命令会安装默认分支。要试用尚未合并的版本，可以在仓库地址后追加 `#` 和分支名或完整的提交哈希。

### 从本地安装包安装

在安装包所在的目录运行以下命令，无需解压。

```bash
dsh plugin --profile desktop add "file:$PWD/dsh-tamio-0.2.0.tgz"
```

也可以解压安装包，在 **Add plugin** 中填写包含 `package.json` 的 `package/` 目录的绝对路径。DSH 会链接本地目录，请保留它。

### 从源码

```bash
git clone https://github.com/Albert-Li-Sz/dsh-tamio.git
cd dsh-tamio
npm test                # 单元与契约测试
npm run check           # 检查语法、双语文案和构建产物一致性
```

浏览器端产物 `client.js` 已随仓库提交。修改 `src/client/` 下的源码后，运行 `npm run build` 重新生成它。随后在 **Add plugin** 中填写当前目录的绝对路径（或使用 `plugin_manager` 的 `install_bundle`）。

### 环境要求

- macOS；已安装 [Tamio](https://github.com/missuo/tamio)，并开启 **Settings › MCP › MCP server**
- DeepSeek Harness `^0.3.0-rc.4 || ^0.4.0-alpha.1`。已在 Web profile 实测 `0.3.0-rc.4`、`0.3.0-rc.5` 和 [`0.4.0-alpha.1`](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-alpha.1)
- 插件自身要求 Node.js `>=22`。桌面版使用内置运行时。独立运行上述 DSH CLI 时按宿主要求使用 `^24.22.3 || >=26.13.1`
- 默认 Tamio 路径为 `/Applications/Tamio.app`；安装在别处时修改 `appPath` / `socketPath`

## 快速开始

1. 在 DSH 侧边栏打开 **Tamio**。
2. 若 Tamio 尚未运行，点击 **Connect to Tamio**；它会尝试打开 Tamio，并最多等待 20 秒让本地 MCP 套接字就绪。
3. 在 **运行命令** 或片段运行窗口中选择主机、分组或标签。默认不选择任何主机，执行全量任务时需明确选择 **所有服务器**。命令会等待 Tamio 原生批准，结果区会汇总成功和失败情况。
4. 展开顶部 **MCP 接入** 卡片确认 DSH 中 `tamio` MCP 服务的状态；需要时使用 **Restart MCP**、**Test MCP**，或用 **Refresh** 刷新。

## MCP 接入

面板的 Host 端直接通过 Tamio 的本地 Unix 套接字通信：使用按行分隔的 JSON-RPC 2.0 与 MCP 协议 `2025-06-18`，客户端名为 `dsh-tamio`。对于 DSH Agent 使用的 MCP 工具命名空间：

| 当前情况 | 插件行为 |
| --- | --- |
| DSH 中已有名为 `tamio` 的 MCP 服务行 | 直接复用该服务，不重复注册，也不修改它的配置；工具仍以 `mcp__tamio__*` 暴露 |
| 无同名服务、`exposeMcpTools: true`，且能找到 `tamio-mcp` | 注册一个归插件所有的 stdio 服务，运行 `<appPath>/Contents/Resources/tamio-mcp`；插件卸载或停用时自动撤销 |
| `exposeMcpTools: false`，或找不到 `tamio-mcp` | 不注册新服务；已有 MCP 服务行保持原样 |

`toolLoading` 可为 `eager`（默认）或 `on-demand`，只影响插件自己注册的服务。**MCP access** 卡片反映 DSH 的 MCP 管理器状态；工具数只取自 DSH。连接或重连期间面板会自动更新状态。DSH Web 通过带路径前缀的反向代理访问时，面板请求会沿用该前缀。

## 配置

打开 **插件 → 已安装 → Tamio → 设置** 可以调整自动注册 MCP、工具加载方式和连接时自动启动。保存时由 DSH 的配置编辑器更新当前插件行并重新加载。若该行已有 home 层覆盖，DSH 会更新共享覆盖项，可能影响其他 profile。面板有操作正在进行时，请等操作完成后再保存。

应用路径、套接字路径及 MCP 名称仍在插件行的 `config` 中设置。默认值来自仓库的 `cordis.patch.yml`。

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `appPath` | `/Applications/Tamio.app` | Tamio 应用路径；用于推导默认套接字路径、`tamio-mcp` 与 **Connect to Tamio** 打开的应用 |
| `socketPath` | `''` | 空值自动使用 `~/Library/Application Support/<bundle-id>/agent.sock`（标准安装为 `sb.moe.tamio`）；支持 `~` |
| `mcpServerName` | `tamio` | 要复用或注册的 DSH MCP 服务名，也决定 `mcp__<name>__*` 前缀 |
| `exposeMcpTools` | `true` | 仅当不存在同名服务且 `tamio-mcp` 可用时注册 DSH MCP 服务；不修改已有服务 |
| `toolLoading` | `eager` | 插件自行注册的服务使用 `eager` 或 `on-demand` 工具加载方式 |
| `launchOnConnect` | `true` | **Connect to Tamio** 在套接字不可用时允许在后台打开 Tamio，并最多等待 20 秒 |

需要覆盖时，在 profile 的 `cordis.patch.yml` 中覆盖 `id: tamio` 行的 `config`。**行级覆盖会整体替换 `config`**，请写全所有需要的键，例如：

```yaml
- id: tamio
  config:
    appPath: /Applications/Tamio.app
    socketPath: ''
    mcpServerName: tamio
    exposeMcpTools: true
    toolLoading: eager
    launchOnConnect: true
```

## 安全与限制

- Tamio 是权限和凭据的最终权威：主机、密钥、片段、转发与命令操作都会等待 Tamio 原生批准，并写入相应主机的活动记录。通过 `activity.log` 登记外部工作与 Tamio 上游行为一致，不经过批准提示，填写时请避免包含机密。
- 密码、私钥和口令只写：插件只把它们发送给 Tamio，不回显、不落盘、不记录日志。编辑主机时不填凭据字段表示保持不变；选择无凭据（`auth: none`）会清除该主机的凭据。
- 浏览器只访问经过认证、仅限本地所有者的 `POST /tamio/api`；请求体上限为 256 KiB，操作名与参数都会校验。
- 不包含终端、SFTP 文件浏览器、VNC 或 iCloud 管理；这些请使用 Tamio 应用。
- 面板读写依赖 Tamio 的 MCP 套接字与 `2025-06-18` 协议；Tamio 侧协议变化时可能需要更新插件。
- 读取请求有 30–45 秒超时；需要用户批准的操作不设本地超时，会等待 Tamio 回复或套接字关闭。命令的单台超时仍由 Tamio 执行。

## 故障排查

| 现象 | 处理 |
| --- | --- |
| 侧边栏没有 **Tamio** | 确认插件与 `tamio` 行已启用；刷新页面或重启 DSH |
| 显示离线或无法连接 | 启动 Tamio，并在 **Settings › MCP › MCP server** 开启服务；然后点击 **Connect to Tamio** |
| MCP 卡片显示不存在 | 检查 `exposeMcpTools`、Tamio 安装路径，以及 DSH 是否启用了 MCP 管理器；已有 `tamio` 行时插件不会重复注册 |
| 请求一直等待 | 到 Tamio 处理批准提示；只要套接字仍连接，插件不会在本地取消等待 |
| 操作被拒绝或超时 | 确认 Tamio 中的批准结果；被拒绝会返回 `TAMIO_DECLINED`，读取超时会返回 `TAMIO_TIMEOUT` |

## 开发

```text
client.js              浏览器端产物（由 src/client/*.js 生成）
src/client/            浏览器端源码与 build.mjs
src/client/locales.js  中英文界面文案
lib/                   Host 端：套接字客户端、API 校验、HTTP 适配
index.js               Host 插件入口
tests/                 Node 测试（协议、API、HTTP、模块注册契约）
docs/API.md            Host ↔ 浏览器接口契约
```

```bash
npm test                # node --test tests/*.test.js
npm run build           # 重新生成 client.js
npm run check           # 检查语法、双语文案和构建产物一致性
npm run test:dsh        # 可选，使用 PATH 中的 dsh 或 DSH_BIN 指定的绝对路径
```

集成测试会在临时 HOME 和 DSH_HOME 中启动独立的 DSH Web 实例，使用模拟的 Tamio 套接字与 stdio 服务，验证认证、总览、MCP 注册、探测、重启、重连及设置保存。测试不会连接真实 SSH 主机。

本地开发时可以通过 **Add plugin** 安装当前目录（会链接到源码目录），或运行 `plugin_manager` 的 `install_bundle`。修改浏览器端源码后重建 `client.js`。本项目没有第三方运行时依赖。

## 许可证

[MIT](LICENSE) © 2026 dsh-tamio contributors。图标与本项目代码均为原创；[Tamio](https://github.com/missuo/tamio) 是独立项目，遵循其自身许可证，未包含在本仓库中。
