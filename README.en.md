<div align="center">

<img src="icon.svg" width="72" alt="dsh-tamio icon"/>

# dsh-tamio

**Use and manage Tamio's SSH hosts, commands, keys, port forwards and activity from DeepSeek Harness.**

[简体中文](./README.md) | **English**

[![dsh-plugin](https://img.shields.io/badge/DeepSeek%20Harness-plugin-4f7cff)](https://github.com/topics/dsh-plugin)
[![version](https://img.shields.io/badge/version-0.2.0-0EA5E9)](./package.json)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

</div>

> A [Tamio](https://github.com/missuo/tamio) management plugin for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness): open a Tamio panel in the DSH sidebar to manage hosts, run commands, save snippets and SSH keys, manage port forwards, review activity, and inspect, restart and test Tamio's MCP connection.

> [!NOTE]
> The plugin works through Tamio's own MCP tools and local Unix socket without modifying the DSH or Tamio installation. Passwords, private keys and passphrases are write-only. Resource changes and commands require Tamio's native approval.

## Features

| Area | What you can do |
| --- | --- |
| **Servers** | Search and filter by group; view CPU, memory, root and all disks, load, network and uptime; add, edit or delete hosts; export the SSH config for the currently filtered hosts |
| **Run command** | Run a command on selected hosts, a group, a tag or all hosts; `sudo -n`, per-server timeout, concurrency and task name; wait for Tamio's approval and review per-host results |
| **Snippets** | Save, edit, delete and run snippets; choose targets before running, or load a snippet into the command box |
| **SSH keys** | Generate an Ed25519 key in Tamio or import an existing private key (with optional public key and passphrase); view, copy and expand public keys; see which hosts use an identity before deleting it |
| **Port forwards** | Add local or remote forwards; start, stop or delete them; see their running state and actual mapping |
| **Activity** | Review recent activity, steps and per-host output, filtered by host; record work done outside Tamio |
| **MCP access** | Inspect MCP state, ownership, tool count and loading mode; connect, restart and probe-test; register the `tamio` MCP server when none exists and configured to do so |

Command output and activity text are bounded; clipped values are flagged. See [docs/API.md](docs/API.md) for the full operation and result contract.

## Install

Before running a command with `--profile desktop`, open DSH Desktop once to initialize the profile, then quit the app completely. For the Web profile, replace `desktop` with `web`.

### From GitHub (recommended)

Open **Plugins → Add plugin** in the DSH sidebar and enter:

```text
https://github.com/Albert-Li-Sz/dsh-tamio.git
```

You can also install from the terminal.

```bash
dsh plugin --profile desktop add github:Albert-Li-Sz/dsh-tamio
```

Confirm that the bundle and its `tamio` row are enabled after installation. If **Tamio** does not appear in the sidebar immediately, refresh the page or restart DSH.

The command above installs the default branch. To try an unmerged version, append `#` and the branch name or full commit hash to the repository spec.

### From a local archive

Run this command in the directory containing the archive. You can leave the archive packed.

```bash
dsh plugin --profile desktop add "file:$PWD/dsh-tamio-0.2.0.tgz"
```

You can also unpack the archive and enter the absolute path of the extracted `package/` directory in **Add plugin**. Keep the directory in place while DSH links to it.

### From source

```bash
git clone https://github.com/Albert-Li-Sz/dsh-tamio.git
cd dsh-tamio
npm test                # unit and contract tests
npm run check           # verify syntax, translations and the generated bundle
```

The browser artifact `client.js` is committed. After editing files under `src/client/`, rebuild it with `npm run build`. Then install the absolute path of this checkout with **Add plugin** (or the `install_bundle` action of `plugin_manager`).

### Requirements

- macOS; [Tamio](https://github.com/missuo/tamio) installed with **Settings › MCP › MCP server** enabled
- DeepSeek Harness `^0.3.0-rc.4 || ^0.4.0-alpha.1`. Tested with the Web profiles of `0.3.0-rc.4`, `0.3.0-rc.5` and [`0.4.0-alpha.1`](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-alpha.1).
- The plugin requires Node.js `>=22`. Desktop ships a runtime. The standalone DSH CLI versions above require `^24.22.3 || >=26.13.1`.
- Default Tamio path `/Applications/Tamio.app`; change `appPath` / `socketPath` when installed elsewhere

## Quick start

1. Open **Tamio** in the DSH sidebar.
2. If Tamio is not running, select **Connect to Tamio**; it asks Tamio to open and waits up to 20 seconds for the local MCP socket.
3. Commands and snippets start with no hosts selected. Choose hosts, a group, a tag or explicitly select **All servers**. Review the targets in Tamio before approving. Results summarize successes and failures.
4. Expand the **MCP access** card to check the DSH `tamio` MCP server; use **Restart MCP**, **Test MCP** or **Refresh** as needed.

## MCP integration

The Host half talks to Tamio's local Unix socket with newline-delimited JSON-RPC 2.0 using MCP protocol `2025-06-18`, under the client name `dsh-tamio`. For the MCP tool namespace available to DSH agents:

| Current situation | Plugin behavior |
| --- | --- |
| DSH already has an MCP server row named `tamio` | Reuse it without registering a duplicate or changing its configuration; its tools remain exposed as `mcp__tamio__*` |
| No row with that name, `exposeMcpTools: true`, and `tamio-mcp` is available | Register a plugin-owned stdio server running `<appPath>/Contents/Resources/tamio-mcp`; the registration is withdrawn when the plugin unloads or is disabled |
| `exposeMcpTools: false`, or `tamio-mcp` cannot be found | Register nothing; existing MCP server rows are left untouched |

`toolLoading` accepts `eager` (default) or `on-demand` and applies only to a server registered by the plugin. The **MCP access** card reflects DSH's MCP manager state; the tool count comes only from DSH. Connection and reconnection status refresh automatically. Browser requests respect the DSH Web path prefix behind a reverse proxy.

## Configuration

Use **Plugins → Installed → Tamio → Settings** for automatic MCP registration, tool loading and launch on connect. Saving uses the DSH config editor and reloads the plugin. If the row already has a home-level override, DSH updates that shared override, which may affect other profiles. Wait for pending panel operations to finish before saving.

Edit paths and the MCP name in the plugin row's `config`. Defaults come from `cordis.patch.yml`.

| Key | Default | Meaning |
| --- | --- | --- |
| `appPath` | `/Applications/Tamio.app` | Tamio app path; used to derive the default socket path, `tamio-mcp` and the app opened by **Connect to Tamio** |
| `socketPath` | `''` | Empty selects `~/Library/Application Support/<bundle-id>/agent.sock` automatically (normally `sb.moe.tamio`); `~` is expanded |
| `mcpServerName` | `tamio` | DSH MCP server name to reuse or register; also the `mcp__<name>__*` prefix |
| `exposeMcpTools` | `true` | Register a DSH MCP server only when none exists with that name and `tamio-mcp` is available; existing rows are never changed |
| `toolLoading` | `eager` | `eager` or `on-demand` tool loading for a server this plugin registers |
| `launchOnConnect` | `true` | Allow **Connect to Tamio** to open Tamio in the background when the socket is unavailable, then wait up to 20 seconds |

To override settings, replace the `config` of the `id: tamio` row in the profile's `cordis.patch.yml`. **A row-level override replaces the whole `config`**, so restate every key you want to keep:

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

## Security and limits

- Tamio remains the authority for permissions and credentials: host, key, snippet, forward and command operations wait for Tamio's native approval and are written to the relevant host's activity. Recording external work with `activity.log` follows Tamio upstream and does not prompt for approval, so avoid putting secrets in it.
- Passwords, private keys and passphrases are write-only: the plugin sends them to Tamio and does not echo, persist or log them. Omitting credentials when editing a host keeps them unchanged; selecting no credentials (`auth: none`) clears the host's stored credential.
- The browser only uses the authenticated, local-owner-only `POST /tamio/api`; request bodies are capped at 256 KiB and operation names and arguments are validated.
- This plugin does not provide a terminal, SFTP browser, VNC or iCloud management; use the Tamio app for those.
- Panel access depends on Tamio's MCP socket and protocol `2025-06-18`; a future Tamio protocol change may require an update.
- Read requests have a 30–45 second timeout. Operations that need user approval have no local timeout and wait for Tamio's reply or for the socket to close. Tamio still enforces each command's per-server timeout.

## Troubleshooting

| Symptom | What to try |
| --- | --- |
| **Tamio** is not in the sidebar | Confirm the bundle and its `tamio` row are enabled; refresh the page or restart DSH |
| Offline or unable to connect | Start Tamio and enable **Settings › MCP › MCP server**, then select **Connect to Tamio** |
| The MCP card says the server does not exist | Check `exposeMcpTools`, the Tamio installation path and that DSH's MCP manager is active; an existing `tamio` row is never duplicated |
| A request stays pending | Respond to Tamio's approval prompt; while the socket is connected, the plugin does not cancel the wait locally |
| An operation is declined or times out | Check the result in Tamio; a decline returns `TAMIO_DECLINED` and a read timeout returns `TAMIO_TIMEOUT` |

## Development

```text
client.js              Browser artifact generated from src/client/*.js
src/client/            Browser sources and build.mjs
src/client/locales.js  Chinese and English UI copy
lib/                   Host socket client, API validation and HTTP adapter
index.js               Host plugin entry
tests/                 Node tests (protocol, API, HTTP, module contracts)
docs/API.md            Host ↔ browser API contract
```

```bash
npm test                # node --test tests/*.test.js
npm run build           # regenerate client.js
npm run check           # verify syntax, translations and artifact freshness
npm run test:dsh        # optional, uses dsh on PATH or an absolute DSH_BIN
```

The integration test boots DSH Web in a temporary HOME and DSH_HOME. It uses a simulated Tamio socket and stdio helper to check authentication, overview, registration, probe, restart, reconnect and settings reload. It never connects to an SSH host.

For local development, install this directory with **Add plugin** (which links the checkout) or use `plugin_manager`'s `install_bundle`. Rebuild `client.js` after changing browser sources. The plugin has no third-party runtime dependencies.

## License

[MIT](LICENSE) © 2026 dsh-tamio contributors. The plugin code and icon are original. [Tamio](https://github.com/missuo/tamio) is a separate project under its own license and is not bundled here.
