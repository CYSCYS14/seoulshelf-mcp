# SeoulShelf MCP examples

Three small, MIT-licensed demo files for the free, read-only, no-sign-in MCP endpoint:
`https://tripshelf.pages.dev/mcp/all` (7 tools on one Streamable HTTP server: Korea travel,
travel abroad, duty-free rules, booking links and itinerary share links).

| File | Needs | What it calls |
|---|---|---|
| [01_claude_desktop_config.json](01_claude_desktop_config.json) | Claude Desktop or Cursor, Node.js 18+ (`npx`) | Connects the client to `/mcp/all` |
| [02_python_mcp_client.py](02_python_mcp_client.py) | Python 3.8+, standard library only | `initialize`, `tools/list`, `seoulshelf_search_courses`, `get_duty_free_rules` |
| [03_node_mcp_client.mjs](03_node_mcp_client.mjs) | Node.js 18+, built-in `fetch` only | `initialize`, `tripshelf_search_courses`, `get_booking_links` |

## 01 - Claude Desktop / Cursor

Claude Desktop's `claude_desktop_config.json` only starts local (stdio) servers, so this file runs
the small [`mcp-remote`](https://www.npmjs.com/package/mcp-remote) bridge with `npx` and forwards
to the endpoint. Merge the `mcpServers` entry into your file and restart Claude Desktop; the same
entry also works in Cursor's `~/.cursor/mcp.json`.

- macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`
- Windows: `%APPDATA%\Claude\claude_desktop_config.json`

Do not put a bare `"url"` entry in `claude_desktop_config.json`: Claude Desktop accepts only local
servers there and drops the entry.

No Node.js needed on Claude Desktop: add a custom connector instead - **Settings › Connectors ›
Add custom connector**, server URL `https://tripshelf.pages.dev/mcp/all`, sign-in method
**No sign-in**. (The free Claude plan allows one custom connector.)

Cursor's native remote form, without the bridge, in `~/.cursor/mcp.json`:

```json
{ "mcpServers": { "shelf-travel": { "url": "https://tripshelf.pages.dev/mcp/all" } } }
```

Claude Code: `claude mcp add --transport http shelf-travel https://tripshelf.pages.dev/mcp/all`

## 02 - Python client (no pip installs)

```bash
python3 02_python_mcp_client.py
```

## 03 - Node.js client (no npm installs)

```bash
node 03_node_mcp_client.mjs
```

Both scripts POST JSON-RPC 2.0 to the endpoint, read a plain JSON or an SSE (`data:`) reply and
print the `structuredContent` of each tool result. They check the MCP handshake, expect exit code
0, and exit 1 with a message on error.

## License

MIT - see [../LICENSE](../LICENSE).
