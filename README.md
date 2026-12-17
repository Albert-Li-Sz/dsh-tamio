# dsh-tamio

**Tamio for DeepSeek Harness** — manage Tamio's SSH hosts, keys, snippets, port forwards and agent activity from a DeepSeek Harness sidebar panel, and give DSH agents Tamio's MCP tools when you want them.

[English](#english) · [简体中文](#简体中文) · [GitHub](https://github.com/Albert-Li-Sz/dsh-tamio)

## English

### What it is

`dsh-tamio` is a local bundle for DeepSeek Harness (DSH) that brings the macOS SSH client [Tamio](https://tamio.sh) into DSH:

- a **Tamio** entry in the DSH sidebar opens a global panel (a top-level tab in the main area) with tabs for **Servers**, **Run command**, **Snippets**, **SSH keys**, **Port forwards** and **Activity**, plus an **MCP access** card;
- optional DSH MCP integration makes Tamio's MCP server available to DSH agents under the `tamio` namespace.

The panel is a front end for Tamio's own MCP tools. The plugin's Host half talks directly to Tamio's per-user Unix socket with line-delimited JSON-RPC (MCP protocol `2025-06-18`) and identifies itself as the client `dsh-tamio`; Tamio remains the authority for credentials, validation, approvals and history.

### Features

- **Servers** — browse Tamio's hosts; search and filter by group; open a host for its live status (CPU, memory, root disk and all disks, load, uptime, network traffic and OS when Tamio has a reading); add, edit or delete hosts with address, port, name, user, group, tags, comment, proxy command and sign-in method (SSH key identity, password, or no credentials); export `ssh_config` Host blocks for the servers currently shown by the search/group filter (all servers when unfiltered; HostName, Port, User and ProxyCommand only, never keys or passwords).
- **Command runner** — run a shell command on selected hosts, every host in a group, every host with a tag, or all hosts. Choose `sudo` (non-interactive `sudo -n`), a per-server timeout (Tamio default 300 s), concurrency (Tamio default 8 servers at once) and a task name that groups related steps in Tamio's history. Results list each host's exit code, output, error, duration and whether output was truncated. Saved snippets can be run the same way with `sudo`, timeout and task.
- **Snippets** — view, add, edit and delete saved commands, then run them across the same target choices.
- **SSH key identities** — list identities with key type, public key and the servers that use them; add an identity by generating a new Ed25519 key in Tamio or importing an existing PEM private key (with optional public key and passphrase); remove identities. Private keys, passwords and passphrases are write-only: Tamio returns only public data and the plugin never stores them.
- **Port forwards** — list local and remote forwards with their running state; add a forward through a host (direction, bind port, target host and port, optionally start it immediately); start, stop and remove forwards.
- **Agent activity** — read recent activity recorded in Tamio (25 entries by default, up to 100, optionally for one host), and record work done outside Tamio with hosts, a summary, optional details, commands and a task name.
- **MCP access** — see the state, ownership, tool count and loading mode of the DSH `tamio` MCP server; connect, restart it, and test it with a probe that does not disturb the live connection. When disconnected, the panel also shows Tamio's configured app/socket paths and whether its socket exists.

### MCP integration

#### Panel ↔ Tamio: the direct socket

The panel's Host half talks straight to Tamio's MCP server over its per-user Unix socket, `~/Library/Application Support/sb.moe.tamio/agent.sock` by default. Messages are newline-delimited JSON-RPC; the plugin initializes with MCP protocol version `2025-06-18` and the client name `dsh-tamio`. That name is what Tamio shows in approval prompts and records in activity, so you can see which agent asked for what. Read-only operations (status, overview, host details, SSH config export, activity list) use the socket directly. Every change to hosts, identities, snippets and port forwards, and every command or forward action, maps to the matching Tamio MCP tool, so Tamio's native approval rules apply; recording an activity entry with `log_activity` writes to Tamio's history directly, as it does for other agents.

The panel's socket client never opens Tamio by itself. Only the explicit **Connect to Tamio** action, with `launchOnConnect: true`, asks Tamio to open in the background when the socket is missing, then waits up to 20 seconds for the socket. The plugin closes its socket link when it unloads (for example when the row is disabled or removed); that does not quit Tamio.

#### DSH agents ↔ Tamio: the `tamio` MCP namespace

DSH presents MCP tools to agents as `mcp__<serverName>__<toolName>`. The plugin uses `mcpServerName` (default `tamio`):

1. **A server with that name already exists** in DSH's MCP manager — configured in the profile, or registered by another plugin — for example this desktop profile's configured `tamio` row. `dsh-tamio` leaves it alone and does not register a duplicate. The **MCP access** card shows that server's status and offers restart and test for it.
2. **No server with that name exists**, `exposeMcpTools` is `true`, and DSH's MCP manager is available: the plugin registers a stdio server named `tamio` that runs `<appPath>/Contents/Resources/tamio-mcp`. Its tools then appear to DSH agents as `mcp__tamio__*`. Tamio's helper relays stdio to the same socket and, as shipped by Tamio, opens Tamio in the background when it cannot reach the socket. The registration belongs to the plugin and lasts for the bundle/row's lifetime: unloading, disabling or removing the plugin withdraws the registration and its tools. It never removes or edits a server row you configured, and it does not touch data in Tamio.
3. **`exposeMcpTools` is `false`**: the plugin never registers a server. Existing DSH `tamio` rows remain as they are, and the panel still shows, restarts and tests them.

`toolLoading` is used when `dsh-tamio` registers the server itself: `eager` (default) exposes the tools directly; `on-demand` keeps the full definitions out of the tool list and lets an agent load the ones it needs with `mcp__<serverName>__load_tools`. A pre-existing server keeps its own configuration. The plugin never edits profile configuration.

MCP tools still enforce Tamio's own approvals: registering or reusing the server does not bypass Tamio's native approval prompts or its client allow rules.

### Requirements

- macOS (Tamio is a macOS app).
- Tamio installed, with its MCP server enabled: open Tamio and turn on **Settings › MCP › MCP server**.
- DeepSeek Harness in the range declared by the bundle's `engines`: `dsh: ^0.3.0-rc.4` (`0.3.0-rc.4` is the installed version this bundle targets) and `node: >=22`.
- The default `appPath` is `/Applications/Tamio.app`. If Tamio is installed elsewhere, set `appPath`; if its socket is not at the default path, set `socketPath`.
- DSH's MCP manager is needed only for the agent-tool integration. Without it, the panel's socket features still work, but the **MCP access** card reports the manager as unavailable and no server is registered.

### Configuration

| Key | Default | Meaning |
| --- | --- | --- |
| `appPath` | `/Applications/Tamio.app` | Location of `Tamio.app`. Used for the default socket location (from the app's bundle identifier, normally `sb.moe.tamio`), the stdio helper `<appPath>/Contents/Resources/tamio-mcp`, and the app opened by **Connect to Tamio**. `~` is expanded. |
| `socketPath` | `''` | Empty means automatic: `~/Library/Application Support/sb.moe.tamio/agent.sock` for the standard app. Set an explicit path if Tamio's MCP socket is elsewhere. `~` is expanded. |
| `mcpServerName` | `tamio` | DSH MCP server name to look for or register, and the agent tool prefix `mcp__<name>__*`. |
| `exposeMcpTools` | `true` | Register a stdio MCP server named by `mcpServerName` when none exists. `false` never registers a server; existing rows remain available. |
| `toolLoading` | `eager` | `eager` or `on-demand`. Used only for the server the plugin registers. |
| `launchOnConnect` | `true` | Let the explicit **Connect to Tamio** action open Tamio when its socket is missing, then wait up to 20 s for the socket. With `false`, **Connect to Tamio** only tries the existing socket. |

These defaults are the `tamio` row inserted by the bundle's own `cordis.patch.yml`. To change them for a profile, override that row's `config` in the profile's loader patch — normally `~/.dsh/profiles/<profile>/cordis.patch.yml` — or use a configuration form if Plugin Manager shows one for the row. A row override replaces `config` wholesale, so restate every key you want to keep:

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

After a manual edit, whether the change applies live or needs a reload or restart is governed by DSH's loader (HMR settings); the plugin does not edit profile configuration. Install and remove the bundle through Plugin Manager or `plugin_manager`, not by editing the profile's `package.json`.

### Install and use

The plugin is published at [Albert-Li-Sz/dsh-tamio](https://github.com/Albert-Li-Sz/dsh-tamio). The current desktop profile has it installed from this checkout through Plugin Manager. For another profile:

1. Open **Plugins** in the DSH sidebar and choose **Add plugin**. Enter the repository URL `https://github.com/Albert-Li-Sz/dsh-tamio.git` (or the absolute path of a local `dsh-tamio` checkout) and install it. From the command line, the equivalent is `dsh plugin --profile desktop add https://github.com/Albert-Li-Sz/dsh-tamio.git`; from an agent session, use `plugin_manager` with action `install_bundle`.
2. Enable the bundle and its `tamio` row under **Plugins**. A local-directory install links that checkout; after changing browser sources, rebuild `client.js` with `node src/client/build.mjs`. DSH's normal reload behavior applies when installed files change.
3. Open **Tamio** in the sidebar. It opens as a global panel tab. If Tamio is not running, start it or press **Connect to Tamio**; use the status badge and the **MCP access** card to confirm the connection.
4. For agent tools, check the **MCP access** card: it shows either the `tamio` server the plugin registered or the existing `tamio` server in your profile. A configured row is managed by DSH's own MCP configuration.

To disable or remove it, switch off the `tamio` row (or the whole bundle) in **Plugins**, or remove the bundle there. The plugin's own MCP registration is withdrawn automatically when the row or bundle unloads; a pre-existing configured `tamio` server is left untouched. `plugin_manager` offers the same operations with `set_plugin`, `set_bundle` and `remove_bundle`. Disabling the plugin does not quit Tamio or delete Tamio's data.

### Security and approvals

- **Tamio decides.** Changes to hosts, identities, snippets and port forwards, along with command runs and port-forward actions, go through Tamio's MCP tools and its native approval prompt; Tamio also records them in the affected server's activity history. Recording an activity entry with `log_activity` appends to that history directly, as it does for other agents. Tamio's own allow rules still apply (its once / for an hour / always settings are handled inside Tamio). While an approval is pending, the panel waits for your answer.
- **Secrets are write-only.** A host password or an identity's private key and passphrase can be entered or generated, but they are sent directly to Tamio over the local socket. The plugin never persists, returns or logs them, and Tamio's tools return only public data. Omitting credential fields on a host edit leaves them unchanged; choosing no credentials (`auth: none`) clears a host's stored credential. Tamio keeps its own encrypted data and Keychain-backed secrets.
- **Owner-only panel API.** The browser calls one endpoint on DSH's WebServer: `POST /tamio/api` with JSON `{ "op": "...", "args": { ... } }`. It requires a live DSH owner session; anonymous requests are refused. Request bodies are capped at 256 KiB, ports must be integers from 1 to 65535, operations are whitelisted, and unexpected errors never echo request bodies.
- **Commands run remotely.** Command executions are carried out by Tamio over SSH on the remote hosts, not on the DSH host. `sudo` uses `sudo -n`, which only works where the remote user may run sudo without a password prompt.
- **Activity is shared history.** Activity entries can contain commands and their output, and entries written earlier or by other people may contain secrets. Do not put passwords, private keys or other secrets in activity summaries, details or commands. Tamio keeps this history with the server and may sync it across the user's Macs according to its own settings.

### Limits and non-goals

- Depends on the Tamio app, its MCP server being turned on, and a reachable socket. Failures are reported as `TAMIO_UNAVAILABLE` (not reachable), `TAMIO_DECLINED` (you declined), `TAMIO_TIMEOUT` (timed out) or `TAMIO_ERROR` (a Tamio tool failure), plus `BAD_REQUEST` for invalid input.
- The direct socket operations follow Tamio's MCP protocol `2025-06-18`; a future protocol change may need a plugin update.
- No terminal, file browser, SFTP client, VNC client or iCloud management is provided here. The panel exposes only what Tamio's MCP tools and [`docs/API.md`](docs/API.md) describe; everything else stays in the Tamio app.
- Secrets cannot be read back through the plugin: no passwords, private keys or passphrases are returned.
- No import, export or backup of the whole Tamio database. The only export is `ssh_config` text (HostName, Port, User, ProxyCommand — never keys); snippets, hosts, keys, forwards and activity stay in Tamio.
- MCP server registration only happens when DSH's MCP manager is available, no server with the configured name exists, and `exposeMcpTools` is true. An existing `tamio` server keeps its own configuration, `toolLoading` setting and owner; the plugin does not change it.
- The panel's socket client opens Tamio only on the explicit **Connect to Tamio** action. Tamio's upstream `tamio-mcp` stdio helper — used when DSH starts the registered or configured MCP server — can also open Tamio in the background when it cannot reach the socket.
- Commands wait for approval, so an operation can stay pending as long as the prompt is unanswered. Long command output and long activity fields are bounded and flagged as truncated; the panel lists at most 100 activity entries per request.

### License

[MIT](LICENSE) © 2026 dsh-tamio contributors. The plugin code and its icon are original work. Tamio is a separate project by its own authors ([tamio.sh](https://tamio.sh), [github.com/missuo/tamio](https://github.com/missuo/tamio)); it is not bundled here.

## 简体中文

### 简介

`dsh-tamio` 是一个本地 DeepSeek Harness（DSH）插件包，把 macOS SSH 客户端 [Tamio](https://tamio.sh) 带进 DSH：

- 在 DSH 侧边栏新增 **Tamio** 入口，打开一个全局面板标签页（主区域的顶层标签），内分 **服务器**（Servers）、**运行命令**（Run command）、**代码片段**（Snippets）、**SSH 密钥**（SSH keys）、**端口转发**（Port forwards）和 **活动**（Activity）六个分区，并提供 **MCP 接入**（MCP access）卡片；
- 可选的 DSH MCP 集成，让 DSH Agent 以 `tamio` 命名空间使用 Tamio 的 MCP 工具。

面板是 Tamio 自身 MCP 工具的前端。插件的 Host 端通过按行分隔的 JSON-RPC（MCP 协议 `2025-06-18`）直接连接 Tamio 的当前用户 Unix 套接字，并以客户端名 `dsh-tamio` 表明身份；凭据、校验、批准和活动记录始终由 Tamio 掌管。

### 功能

- **主机** — 浏览 Tamio 中的主机；搜索并按分组筛选；查看单台主机的实时状态（Tamio 有读数时显示 CPU、内存、根磁盘与全部磁盘、负载、运行时间、网络流量和操作系统）；添加、编辑或删除主机（地址、端口、名称、用户名、分组、标签、备注、ProxyCommand 以及登录方式：SSH 密钥身份、密码或免凭据）；导出当前搜索或分组筛选结果中主机的 `ssh_config` Host 配置（未筛选时为全部主机；仅含 HostName、Port、User 和 ProxyCommand，绝不含密钥或密码）。
- **命令执行** — 在所选主机、某个分组、某个标签下的全部主机或所有主机上执行 Shell 命令。可设置 `sudo`（非交互式 `sudo -n`）、单台超时（Tamio 默认 300 秒）、并发数（Tamio 默认同时 8 台）以及用于在 Tamio 历史中归并步骤的任务名。结果列出每台主机的退出码、输出、错误、耗时以及输出是否被截断。也可以同样方式运行已保存的代码片段（支持 `sudo`、超时和任务名）。
- **代码片段（Snippets）** — 查看、添加、编辑和删除常用命令，并用与命令执行相同的目标选择方式运行它们。
- **SSH 密钥身份（Identities）** — 列出身份及其密钥类型、公钥和使用该身份的主机；通过让 Tamio 生成新的 Ed25519 密钥，或导入已有的 PEM 私钥（可附带公钥和口令）来添加身份；删除身份。私钥、密码和口令都是只写的：Tamio 只返回公开数据，插件从不保存它们。
- **端口转发** — 列出本地和远程转发及其运行状态；为某台主机添加转发（方向、监听端口、目标主机与端口，可选择立即启动）；启动、停止和删除转发。
- **Agent 活动记录** — 查看 Tamio 记录的近期活动（默认 25 条，最多 100 条，可按主机筛选）；也可以登记在 Tamio 之外完成的工作，填写主机、摘要，以及可选的详情、命令和任务名。
- **MCP 接入** — 查看 DSH 中 `tamio` MCP 服务的状态、归属、工具数量与工具加载方式；支持连接、重启该服务，并通过不影响当前连接的探测进行测试。未连接时，面板还会显示 Tamio 所配置的应用/套接字路径和套接字是否存在。

### MCP 集成方式

#### 面板 ↔ Tamio：直接连接 Unix 套接字

面板的 Host 端直接连接 Tamio 的 MCP 服务，地址是当前用户的 Unix 套接字，默认位于 `~/Library/Application Support/sb.moe.tamio/agent.sock`。消息为按行分隔的 JSON-RPC；插件以 MCP 协议版本 `2025-06-18` 初始化，客户端名为 `dsh-tamio`。Tamio 会在批准提示和活动记录中显示这个名字，方便你分辨是哪个 Agent 发起的操作。只读操作（状态、总览、主机详情、SSH 配置导出、活动列表）直接走套接字；对主机、身份、代码片段和端口转发的更改，以及命令执行和转发操作，都映射到对应的 Tamio MCP 工具，因此仍受 Tamio 原生批准规则约束；通过 `log_activity` 登记活动则和其他 Agent 一样直接写入 Tamio 的历史记录。

面板的套接字客户端不会自行启动 Tamio。只有在显式点击 **连接 Tamio**（Connect to Tamio）且 `launchOnConnect: true` 时，插件才会在套接字不存在时请 Tamio 在后台启动，并最多等待 20 秒让套接字就绪。插件卸载（例如禁用或移除该行）时会关闭自己的套接字连接，这不会退出 Tamio。

#### DSH Agent ↔ Tamio：`tamio` MCP 命名空间

DSH 向 Agent 展示 MCP 工具时使用 `mcp__<serverName>__<toolName>`。插件使用 `mcpServerName`（默认 `tamio`）：

1. **DSH 的 MCP 管理器中已存在同名服务**（例如在 Profile 中配置的服务，或由其他插件注册的服务 —— 本桌面 Profile 就已配置了一个 `tamio` 服务）：`dsh-tamio` 不会重复注册，也不会改动它；**MCP 接入** 卡片会显示该服务的状态，并提供重启和测试。
2. **不存在同名服务**、`exposeMcpTools` 为 `true` 且 DSH 的 MCP 管理器可用时：插件注册一个名为 `tamio` 的 stdio 服务，运行 `<appPath>/Contents/Resources/tamio-mcp`，其工具以 `mcp__tamio__*` 提供给 DSH Agent。Tamio 自带的这个辅助程序会把 stdio 转发到同一个套接字，并在无法连接套接字时按上游设计在后台打开 Tamio。该注册归插件所有，生命周期与插件包/行一致：卸载、禁用或移除插件时，注册及其工具会被自动撤销；它绝不会删除或修改你自行配置的服务行，也不会改动 Tamio 中的数据。
3. **`exposeMcpTools` 为 `false`**：插件从不注册服务。已有的 DSH `tamio` 服务行保持原样，面板仍然可以查看、重启和测试它。

`toolLoading` 仅在插件自行注册服务时生效：`eager`（默认）直接暴露工具定义；`on-demand` 不在工具列表中携带完整定义，Agent 需要时通过 `mcp__<serverName>__load_tools` 加载。已存在的服务保留其自身配置。插件从不修改 Profile 配置。

通过上述方式获得的 MCP 工具仍然要经过 Tamio 自己的批准流程：注册或复用服务并不能绕过 Tamio 的原生批准提示及其客户端放行规则。

### 环境要求

- macOS（Tamio 是 macOS 应用）。
- 已安装 Tamio，并已开启其 MCP 服务：打开 Tamio，在 **Settings › MCP › MCP server** 中开启。
- DeepSeek Harness 版本需满足插件包的 `engines` 声明：`dsh: ^0.3.0-rc.4`（本插件包针对 `0.3.0-rc.4` 构建）以及 `node: >=22`。
- 默认 `appPath` 为 `/Applications/Tamio.app`。若 Tamio 安装在其他位置，请设置 `appPath`；若套接字不在默认路径，请设置 `socketPath`。
- 只有 Agent 工具集成需要 DSH 的 MCP 管理器。没有它时，面板的套接字功能仍可使用，但 **MCP 接入** 卡片会报告管理器不可用，也不会注册任何服务。

### 配置

| 配置项 | 默认值 | 说明 |
| --- | --- | --- |
| `appPath` | `/Applications/Tamio.app` | `Tamio.app` 的位置。用于推导默认套接字路径（依据应用的 bundle identifier，通常为 `sb.moe.tamio`）、stdio 辅助程序 `<appPath>/Contents/Resources/tamio-mcp`，以及 **连接 Tamio** 时打开的应用。支持 `~` 展开。 |
| `socketPath` | `''` | 留空表示自动：标准安装下为 `~/Library/Application Support/sb.moe.tamio/agent.sock`。若 Tamio 的 MCP 套接字位于别处，请显式填写。支持 `~` 展开。 |
| `mcpServerName` | `tamio` | 要查找或注册的 DSH MCP 服务名，也是 Agent 工具前缀 `mcp__<name>__*` 中的名称。 |
| `exposeMcpTools` | `true` | 在不存在同名服务时注册 stdio MCP 服务。设为 `false` 时从不注册，已有服务行仍可使用。 |
| `toolLoading` | `eager` | `eager` 或 `on-demand`。仅用于插件自己注册的服务。 |
| `launchOnConnect` | `true` | 允许显式 **连接 Tamio** 在套接字缺失时打开 Tamio，并最多等待 20 秒。设为 `false` 时，**连接 Tamio** 只尝试已有套接字。 |

以上默认值来自插件包自带的 `cordis.patch.yml` 中插入的 `tamio` 行。若要为某个 Profile 修改，请在 Profile 的加载器补丁（通常为 `~/.dsh/profiles/<profile>/cordis.patch.yml`）中覆盖该行的 `config`，或在 Plugin Manager 为该行提供配置表单时通过表单修改。行级覆盖会整体替换 `config`，因此请写出所有要保留的键，例如：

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

手动编辑后，配置是即时生效还是需要重新加载/重启，由 DSH 的加载器（HMR 设置）决定；插件本身不会修改 Profile 配置。请通过 Plugin Manager 或 `plugin_manager` 安装和移除插件包，不要通过编辑 Profile 的 `package.json` 来安装。

### 安装与使用

插件已发布到 [Albert-Li-Sz/dsh-tamio](https://github.com/Albert-Li-Sz/dsh-tamio)。当前桌面 Profile 已通过 Plugin Manager 安装本目录的版本。若要在其他 Profile 使用：

1. 在 DSH 侧边栏打开 **Plugins**，选择 **Add plugin**，填入仓库地址 `https://github.com/Albert-Li-Sz/dsh-tamio.git`（或本地 `dsh-tamio` 目录的绝对路径）并安装。命令行的等价写法是 `dsh plugin --profile desktop add https://github.com/Albert-Li-Sz/dsh-tamio.git`；在 Agent 会话中可以使用 `plugin_manager` 的 `install_bundle` 操作。
2. 在 **Plugins** 中启用该插件包及其 `tamio` 行。通过本地目录安装会链接该目录；修改浏览器端源码后，用 `node src/client/build.mjs` 重新生成 `client.js`。安装文件变更时遵循 DSH 正常的重新加载行为。
3. 在侧边栏打开 **Tamio**，面板会作为全局标签页打开。如果 Tamio 尚未运行，请先启动它或点击 **连接 Tamio**，并通过状态徽标与 **MCP 接入** 卡片确认连接。
4. 如需让 Agent 使用工具，查看 **MCP 接入** 卡片：它会显示插件注册的 `tamio` 服务或 Profile 中已有的 `tamio` 服务。自行配置的服务行由 DSH 自身的 MCP 配置管理。

停用或卸载时，在 **Plugins** 中关闭 `tamio` 行（或整个插件包），或直接移除插件包。行或插件包卸载时，插件自己注册的 MCP 服务会被自动撤销；已有的 `tamio` 配置行不受影响。`plugin_manager` 的 `set_plugin`、`set_bundle` 和 `remove_bundle` 提供相同能力。禁用插件不会退出 Tamio，也不会删除 Tamio 中的数据。

### 安全与批准

- **由 Tamio 把关。** 对主机、身份、代码片段和端口转发的更改，以及命令执行和端口转发操作，都通过 Tamio 的 MCP 工具发起，并经过 Tamio 原生批准提示；Tamio 还会把它们记入相关主机的活动历史。通过 `log_activity` 登记活动则和其他 Agent 一样直接追加到历史记录。Tamio 自己的放行规则仍然生效（一次、一小时或始终允许都由 Tamio 内部管理）。批准提示未处理时，面板会等待你的回答。
- **机密信息只写。** 主机密码、身份的私钥和口令可以输入或由 Tamio 生成，但会直接通过本地套接字发送给 Tamio。插件从不保存、返回或记录它们，Tamio 的工具也只返回公开数据。编辑主机时未填写的凭据字段表示保持不变；选择免凭据（`auth: none`）会清除该主机保存的凭据。Tamio 用自己的加密存储和 Keychain 保管这些机密。
- **仅限所有者的面板 API。** 浏览器只调用 DSH WebServer 上的一个端点：`POST /tamio/api`，JSON 请求体为 `{ "op": "...", "args": { ... } }`。它要求有效的 DSH 所有者会话，匿名请求会被拒绝。请求体上限 256 KiB，端口必须是 1 到 65535 的整数，操作名经过白名单校验，意外错误不会回显请求体。
- **命令在远端执行。** 命令由 Tamio 通过 SSH 发往远程主机执行，而非在 DSH 所在主机上执行。`sudo` 使用 `sudo -n`，仅适用于远端用户无需交互输入密码即可执行 sudo 的环境。
- **活动记录是共享历史。** 活动条目可能包含命令及其输出，较早或其他使用者留下的条目也可能含有敏感信息。请勿在活动摘要、详情或命令中填写密码、私钥等机密。Tamio 会把历史记录保存在服务器一侧，并按其自身设置在你的多台 Mac 之间同步。

### 限制与不包含的内容

- 依赖 Tamio 应用、已开启的 MCP 服务以及可访问的套接字。失败时面板会报告 `TAMIO_UNAVAILABLE`（无法连接）、`TAMIO_DECLINED`（你拒绝了操作）、`TAMIO_TIMEOUT`（超时）或 `TAMIO_ERROR`（Tamio 工具失败），输入无效时为 `BAD_REQUEST`。
- 直接走套接字的操作遵循 Tamio 的 MCP 协议 `2025-06-18`；如果 Tamio 未来更改协议，可能需要更新插件。
- 本插件不提供终端、文件浏览器、SFTP 客户端、VNC 客户端或 iCloud 管理。面板只暴露 Tamio 的 MCP 工具及 [`docs/API.md`](docs/API.md) 所描述的能力，其余功能请在 Tamio 应用中使用。
- 无法通过插件读回机密：不会返回密码、私钥或口令。
- 不支持导入、导出或备份整个 Tamio 数据库。唯一的导出是 `ssh_config` 文本（HostName、Port、User、ProxyCommand，绝不含密钥）；主机、密钥、代码片段、转发和活动记录都留在 Tamio 中。
- 只有当 DSH 的 MCP 管理器可用、没有同名服务且 `exposeMcpTools` 为 `true` 时，插件才会注册 MCP 服务。已存在的 `tamio` 服务保留其自身配置、`toolLoading` 设置和归属，插件不会改动它。
- 面板的套接字客户端只会在显式 **连接 Tamio** 时打开 Tamio。Tamio 上游的 `tamio-mcp` stdio 辅助程序（DSH 启动已注册或已配置的 MCP 服务时使用）在无法连接套接字时，也可能按上游行为在后台打开 Tamio。
- 命令必须等待批准，因此批准提示未回答时，操作可以一直处于等待状态。过长的命令输出和活动字段会被截断并带有截断标记；面板每次请求最多列出 100 条活动记录。

### 许可证

[MIT](LICENSE) © 2026 dsh-tamio contributors。插件代码和图标均为原创。Tamio 是独立项目，归其作者所有（[tamio.sh](https://tamio.sh)，[github.com/missuo/tamio](https://github.com/missuo/tamio)），并未包含在本插件包中。
