#!/usr/bin/env python3
"""SeoulShelf MCP demo client - Python 3.8+, standard library only (no pip installs).

Calls the free, read-only, no-sign-in MCP endpoint over Streamable HTTP:
    https://tripshelf.pages.dev/mcp/all

What it does
  1. initialize               - opens an MCP session
  2. tools/list               - lists the 6 tools the server offers
  3. seoulshelf_search_courses - 3-day Seoul courses (English), up to 3
  4. get_duty_free_rules       - Japan -> Korea allowances and entry form

Run:
    python3 02_python_mcp_client.py
"""

import json
import sys
import urllib.error
import urllib.request

ENDPOINT = "https://tripshelf.pages.dev/mcp/all"
PROTOCOL_VERSION = "2025-06-18"
TIMEOUT_SECONDS = 30

_request_id = 0


def rpc(method, params=None):
    """Send one JSON-RPC request to the MCP endpoint and return its result."""
    global _request_id
    _request_id += 1

    payload = {"jsonrpc": "2.0", "id": _request_id, "method": method}
    if params is not None:
        payload["params"] = params

    request = urllib.request.Request(
        ENDPOINT,
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
            "MCP-Protocol-Version": PROTOCOL_VERSION,
            "User-Agent": "seoulshelf-mcp-python-example/1.0",
        },
    )

    with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
        body = response.read().decode("utf-8")
        content_type = response.headers.get("Content-Type", "")

    # Streamable HTTP servers may answer with plain JSON or with an SSE stream.
    if "text/event-stream" in content_type or body.lstrip().startswith(("event:", "data:")):
        data_lines = [line[5:].strip() for line in body.splitlines() if line.startswith("data:")]
        if data_lines:
            body = data_lines[-1]

    message = json.loads(body)
    if "error" in message:
        error = message["error"]
        raise RuntimeError("{} failed: {} {}".format(method, error.get("code"), error.get("message")))
    return message["result"]


def call_tool(name, arguments):
    """Call one MCP tool and return its structured result as a dict."""
    result = rpc("tools/call", {"name": name, "arguments": arguments})
    text = "".join(part.get("text", "") for part in result.get("content") or [])
    if result.get("isError"):
        raise RuntimeError("{} returned an error: {}".format(name, text))
    if result.get("structuredContent") is not None:
        return result["structuredContent"]
    return json.loads(text)


def short(text, limit=72):
    """First sentence of a description, shortened to fit one line."""
    sentence = (text or "").strip().split("\n")[0].split(". ")[0].rstrip(".")
    return sentence if len(sentence) <= limit else sentence[: limit - 3].rstrip() + "..."


def main():
    print("SeoulShelf MCP demo - Python standard library only")
    print("Endpoint: {}\n".format(ENDPOINT))

    # 1. Handshake
    info = rpc(
        "initialize",
        {
            "protocolVersion": PROTOCOL_VERSION,
            "capabilities": {},
            "clientInfo": {"name": "seoulshelf-python-example", "version": "1.0.0"},
        },
    )
    server = info["serverInfo"]
    print("initialize   {} (protocol {})".format(server.get("title") or server["name"], info["protocolVersion"]))

    # 2. List the tools
    tools = rpc("tools/list")["tools"]
    print("\ntools/list   {} tools".format(len(tools)))
    for tool in tools:
        print("  {:<30} {}".format(tool["name"], short(tool.get("description", ""))))

    # 3. Seoul courses, 3 days
    result = call_tool(
        "seoulshelf_search_courses",
        {"place": "seoul", "days": 3, "lang": "en", "limit": 3},
    )
    print("\nseoulshelf_search_courses(place=seoul, days=3, lang=en, limit=3) - {} matches".format(result["matches"]))
    for course in result["courses"]:
        cost = course.get("estimated_cost", {})
        print("  {:<16} {} ({} days)".format(course["course_id"], course["title"], course["days"]))
        print(
            "  {:<16} {:,} KRW for 2 travellers - {:,} KRW per person (estimate)".format(
                "", cost.get("total_krw", 0), cost.get("per_person_krw", 0)
            )
        )
        print("  {:<16} {}".format("", course["open_in_app"]))
    print("  data_version {} - exchange_rate_date {}".format(result.get("data_version"), result.get("exchange_rate_date")))

    # 4. Duty-free rules, Japan -> Korea
    rules = call_tool("get_duty_free_rules", {"from": "jp", "to": "kr", "lang": "en"})
    arriving = rules["arriving"]
    route = rules["route"]
    print("\nget_duty_free_rules(from=jp, to=kr, lang=en) - {} -> {}".format(route["from"], route["to"]))
    print("  goods     {}".format(arriving.get("goods_limit")))
    print("  alcohol   {}".format(arriving.get("alcohol")))
    print("  tobacco   {}".format(short(arriving.get("tobacco"), 110)))
    print("  form      {}".format(arriving.get("entry_form")))
    print("  checked   {}".format(rules.get("last_checked")))
    print("  open app  {}".format(rules.get("open_in_app")))

    print("\nDone.")


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(errors="replace")
    try:
        main()
    except (urllib.error.URLError, RuntimeError, ValueError, KeyError) as error:
        print("error: {}".format(error), file=sys.stderr)
        sys.exit(1)
