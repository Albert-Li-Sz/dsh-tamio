# Tamio plugin host API

The browser half talks to one authenticated, owner-only Host endpoint:

`POST /tamio/api` with JSON `{ "op": "<operation>", "args": { ... } }`.

Every response is JSON. Success is `{ "ok": true, "data": <value> }`. Failure is
`{ "ok": false, "error": { "code": "<code>", "message": "<human readable>" } }`.
The endpoint requires a live DSH owner Peer; anonymous requests are refused by
the WebServer. The adapter also rejects missing and non-owner Peers. An authenticated owner `GET` returns 405. The browser resolves `tamio/api` relative to the DSH document, preserving any proxy prefix.

Panel operations use Tamio’s Unix socket, the DSH MCP manager or the DSH config editor. Tamio remains the authority for validation,
keychain data and user approval. No operation accepts or returns a stored
password, private key or passphrase; password/private-key inputs are write-only.

## Connection status

`op: "status"` → `ConnectionStatus`:

```js
{
  launchOnConnect: boolean,
  app: {
    installed: boolean,
    appPath: string,
    mcpCommand: string,
    socketPath: string,
    socketExists: boolean
  },
  socket: {
    connected: boolean,
    serverInfo: { name: string, version: string } | null,
    protocolVersion: string | null,
    toolCount: number
  },
  mcp: {
    serverName: string,
    managerAvailable: boolean,
    exists: boolean, // excludes removed entries retained for cleanup
    registrationEnabled?: boolean,
    registeredByPlugin: boolean,
    owner: "plugin" | "configured" | "other" | "none",
    toolLoading: string | null,
    status: {
      state: "connected" | "connecting" | "reconnecting" | "closed"
           | "waiting-credentials" | "waiting-authorization"
           | "failed" | "disabled",
      toolCount?: number,
      attempt?: number,
      lastError?: string,
      reason?: string
    } | null,
    exposed: boolean, // true while the mcpManager status is "connected"
    message: string | null
  }
}
```

## Data operations

- `status` `{}` → `ConnectionStatus`. Does not launch Tamio.
- `overview` `{}` → `{ connection: ConnectionStatus, hosts: Host[],
  identities: Identity[], snippets: Snippet[], portForwards: PortForward[] }`.
  Connects to an existing socket when needed; does not launch the app.
- `activity.list` `{ host?: string, limit?: number }` → `ActivityEntry[]`.
  Default limit 25, max 100. Host is a host id, name or address. Long fields are
  bounded by the Host: detail 12,000 chars, the newest 25 steps (chronological
  order), results 20, result tails 2,000 chars. Flags include
  `detailTruncated`, `resultsTruncated`, `stepsTruncated` and per-result/step
  `tailTruncated` / `detailTruncated`. `stepsOffset` is the number of oldest
  steps omitted from the returned window (0 when none); step `resultsTruncated`
  marks a step whose per-host result list was clipped.
- `host.details` `{ host: string }` → `Host & { status: Metrics | null }`.
- `sshConfig` `{ hosts?: string[] }` → `{ text: string }`.

`Host` is the Tamio MCP shape: `{ id, name, address, port, username, group,
tags, comment, auth, identity?, keyType?, lastConnected?, proxyCommand }`.
`Identity`: `{ id, name, group, kind, keyType?, publicKey?, usedBy: string[] }`.
`Snippet`: `{ id, name, group, code, comment }`.
`PortForward`: `{ id, host?, direction: "local"|"remote", bindPort,
targetHost, targetPort, running }`.
`ActivityEntry` mirrors Tamio's activity fields: `{ id, date, device, client,
tool, hosts, hostNames, summary, detail, outcome, task?, results, steps? }`.

## Connection operations

- `connect` `{}` → `ConnectionStatus`. Connects to the socket; when absent and
  `launchOnConnect` is true, asks Tamio to launch in the background and waits up
  to 20 seconds for its socket.
- `disconnect` `{}` → `ConnectionStatus`. Closes only the plugin's socket link.
- `mcp.restart` `{}` → `ConnectionStatus`. Calls `mcpManager.restart` for the
  configured/registered server and reports errors; never edits profile rows.
- `mcp.test` `{}` → `{ ok: boolean, durationMs?: number, serverInfo?: object,
  toolNames?: string[], truncated?: boolean, message?: string }`.
  Runs `mcpManager.probe` without changing the live connection.

## Plugin settings

- `settings.get` returns `{ revision, editable, mcpServerName, exposeMcpTools, launchOnConnect, toolLoading }`. The revision is scoped to this plugin instance.
- `settings.save` accepts only `{ revision, exposeMcpTools: boolean, launchOnConnect: boolean, toolLoading: "eager" | "on-demand" }` and returns `{ saved: true }`. Read settings again after saving. DSH applies the current row through its config editor and may reload the plugin. Paths and server names cannot be changed through this endpoint.
- `SETTINGS_CHANGED` requires a fresh read. `TAMIO_BUSY` prevents overlapping saves and edits while panel work is pending. `SETTINGS_ERROR` reports an editor failure without forwarding the profile document.

## Management operations

Each operation maps directly to the Tamio MCP tool of the same meaning. They
wait for Tamio's native approval except for external activity notes (`activity.log`), which are recorded directly. After success the UI reloads `overview` (or `activity.list`).

- `host.add`: `{ address, name?, port?, username?, group?, tags?,
  comment?, identity?, password?, auth?: "none", proxy_command? }` → `Host`.
- `host.update`: `{ host, address?, name?, port?, username?, group?, tags?,
  comment?, identity?, password?, auth?: "none", proxy_command? }` → `Host`.
  `host` is the current id/name/address. Omitted credential fields mean "leave
  unchanged"; `auth: "none"` clears credentials.
- `host.remove`: `{ host }` → `{ removed }`.
- `identity.add`: `{ name, group?, generate?: boolean, private_key?,
  public_key?, passphrase? }` → `Identity`. Private fields are write-only.
- `identity.remove`: `{ identity }` → `{ removed }`.
- `snippet.add`: `{ name, code, group?, comment? }` → `Snippet`.
- `snippet.update`: `{ snippet, name?, code?, group?, comment? }` → `Snippet`.
- `snippet.remove`: `{ snippet }` → `{ removed }`.
- `forward.add`: `{ host, direction?: "local"|"remote", bind_port,
  target_host, target_port, start?: boolean }` → `PortForward`.
- `forward.start` / `forward.stop` / `forward.remove`: `{ forward }` →
  `PortForward` or `{ removed }`.
- `activity.log`: `{ hosts: string[], summary, details?, commands?: string[],
  task? }` → `{ recorded }`.
- `command.run`: `{ targets: Target, command, sudo?, timeout?, concurrency?,
  task? }` → `RunResult[]`.
- `command.runSnippet`: `{ targets: Target, snippet, sudo?, timeout?, task? }`
  → `RunResult[]`.

`Target` is `{ hosts?: string[], group?: string, tag?: string, all?: boolean }`.
`RunResult` is Tamio's shape: `{ host, hostID, exitCode, output, truncated,
error?, seconds }`. `output` is bounded at 50,000 characters per host; a
clipped value sets `truncated: true` (as does Tamio's own truncation).

Read requests that are not waiting on user approval use a bounded RPC timeout
(30 seconds, or 45 seconds for `host.details`). Management and command
operations pass `timeoutMs: 0` to the socket client, so they wait until Tamio
replies or its socket closes rather than being cancelled locally while an
approval prompt is open. The per-server command timeout is still enforced by
Tamio and is separate from this wait.

`mcp.test` runs a new probe. `mcp.restart` rebuilds the live instance. Neither
edits profile rows. `mcp.exposed` is true only when the mcpManager status state
is `connected`; `mcp.exists` is true for an entry in any state.

## Validation and error handling

The Host trims required strings, rejects empty required fields, validates ports
as integers 1–65535, caps request bodies at 256 KiB, and whitelists `op` names.
Unknown operations return `BAD_REQUEST`. Tamio unavailability is reported as
`TAMIO_UNAVAILABLE`, a user decline as `TAMIO_DECLINED`, timeouts as
`TAMIO_TIMEOUT`, and Tamio tool failures as `TAMIO_ERROR`. Unexpected failures
must not echo input bodies (which may contain secrets) in error messages.

Domain failures (including `BAD_REQUEST` and the Tamio codes) return HTTP 200
with `{ ok: false, error }`; callers should parse JSON before checking `ok`.
Request-level failures still carry the same JSON envelope: non-POST is 405,
wrong media type is 415, too-large bodies are 413, and a missing or non-owner Peer is 403 at the adapter. Invalid UTF-8 is rejected.
