#!/usr/bin/env node
// Fixture only. Serve both a fake Tamio MCP helper (stdio) and the panel socket.
// Never connect to a host, launch an application or execute a supplied command.
import { createInterface } from 'node:readline'
import { createServer } from 'node:net'

const hosts = [
  { id: 'one', name: 'Demo Web', address: '192.0.2.1', username: 'demo', group: 'Lab', tags: ['web'], port: 22 },
  { id: 'two', name: 'Demo Data', address: '192.0.2.2', username: 'demo', group: 'Lab', tags: ['db'], port: 22 },
]
const responses = {
  list_hosts: hosts,
  list_snippets: [{ id: 'sample', name: 'Demo snippet', code: 'uptime' }],
  list_identities: [],
  list_port_forwards: [],
  get_activity: [],
  get_host: { ...hosts[0], status: { cpuPercent: 12, memoryPercent: 63, uptimeSeconds: 123 } },
  run_command: [{ host: 'Demo Web', hostID: 'one', exitCode: 0, output: 'Fixture only' }],
  run_snippet: [{ host: 'Demo Web', hostID: 'one', exitCode: 1, output: 'Fixture failure' }],
}

function serve(input, output) {
  createInterface({ input }).on('line', line => {
    const { method, id, params } = JSON.parse(line)
    if (id === undefined) return
    let result
    if (method === 'initialize') {
      result = { protocolVersion: params.protocolVersion, capabilities: { tools: {} },
        serverInfo: { name: 'tamio-fixture', version: '1.0.0' } }
    } else if (method === 'tools/list') {
      result = { tools: Object.keys(responses).map(name => ({ name, description: name, inputSchema: { type: 'object' } })) }
    } else if (method === 'tools/call' && Object.hasOwn(responses, params.name)) {
      result = { content: [{ type: 'text', text: JSON.stringify(responses[params.name]) }] }
    } else {
      result = { content: [{ type: 'text', text: 'Unsupported fixture operation' }], isError: true }
    }
    output.write(JSON.stringify({ jsonrpc: '2.0', id, result }) + '\n')
  })
}

if (process.argv[2] === '--socket') {
  createServer(socket => serve(socket, socket)).listen(process.argv[3], () => console.log('ready'))
} else {
  serve(process.stdin, process.stdout)
}
