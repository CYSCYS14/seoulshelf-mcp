#!/usr/bin/env node
// SeoulShelf MCP demo client - Node.js 18+ only (built-in fetch, zero npm installs).
//
// Calls the free, read-only, no-sign-in MCP endpoint over Streamable HTTP:
//     https://tripshelf.pages.dev/mcp/all
//
// What it does
//   1. initialize               - opens an MCP session
//   2. tripshelf_search_courses - 3-day Tokyo courses (English), up to 3
//   3. get_booking_links        - stays, tours and tickets for the first course found
//
// Run:
//     node 03_node_mcp_client.mjs

const ENDPOINT = "https://tripshelf.pages.dev/mcp/all";
const PROTOCOL_VERSION = "2025-06-18";

let requestId = 0;

async function rpc(method, params) {
  requestId += 1;
  const payload = { jsonrpc: "2.0", id: requestId, method };
  if (params !== undefined) payload.params = params;

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": PROTOCOL_VERSION,
      "User-Agent": "seoulshelf-mcp-node-example/1.0",
    },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error(`${method} failed: HTTP ${response.status} ${response.statusText}`);

  let body = await response.text();
  const contentType = response.headers.get("content-type") || "";

  // Streamable HTTP servers may answer with plain JSON or with an SSE stream.
  if (contentType.includes("text/event-stream") || /^\s*(event|data):/.test(body)) {
    const dataLines = body.split(/\r?\n/).filter((line) => line.startsWith("data:"));
    if (dataLines.length > 0) body = dataLines[dataLines.length - 1].slice(5).trim();
  }

  const message = JSON.parse(body);
  if (message.error) throw new Error(`${method} failed: ${message.error.code} ${message.error.message}`);
  return message.result;
}

async function callTool(name, args) {
  const result = await rpc("tools/call", { name, arguments: args });
  const text = (result.content || []).map((part) => part.text || "").join("");
  if (result.isError) throw new Error(`${name} returned an error: ${text}`);
  if (result.structuredContent != null) return result.structuredContent;
  return JSON.parse(text);
}

function short(text, limit = 72) {
  const sentence = String(text || "").trim().split("\n")[0].split(". ")[0].replace(/\.$/, "");
  return sentence.length <= limit ? sentence : `${sentence.slice(0, limit - 3).trimEnd()}...`;
}

function krw(amount) {
  return typeof amount === "number" ? `${amount.toLocaleString("en-US")} KRW` : "n/a";
}

function dayLabel(days) {
  if (!Array.isArray(days) || days.length === 0) return "days n/a";
  return days.length === 1 ? `day ${days[0]}` : `days ${days.join(", ")}`;
}

async function main() {
  console.log("SeoulShelf MCP demo - Node.js built-ins only");
  console.log(`Endpoint: ${ENDPOINT}\n`);

  // 1. Handshake
  const info = await rpc("initialize", {
    protocolVersion: PROTOCOL_VERSION,
    capabilities: {},
    clientInfo: { name: "seoulshelf-node-example", version: "1.0.0" },
  });
  const server = info.serverInfo;
  console.log(`initialize   ${server.title || server.name} (protocol ${info.protocolVersion})`);

  // 2. Find a Tokyo course
  const search = await callTool("tripshelf_search_courses", {
    place: "tokyo",
    days: 3,
    lang: "en",
    limit: 3,
  });
  console.log(`\ntripshelf_search_courses(place=tokyo, days=3, lang=en, limit=3) - ${search.matches} matches`);
  for (const course of search.courses) {
    const cost = course.estimated_cost || {};
    console.log(`  ${course.course_id.padEnd(18)} ${course.title} (${course.days} days)`);
    console.log(`  ${"".padEnd(18)} ${krw(cost.total_krw)} for 2 travellers - ${krw(cost.per_person_krw)} per person (estimate)`);
    console.log(`  ${"".padEnd(18)} ${course.open_in_app}`);
  }
  console.log(`  data_version ${search.data_version} - exchange_rate_date ${search.exchange_rate_date}`);

  const first = search.courses && search.courses[0];
  if (!first) {
    console.log("\nNo course found.");
    return;
  }

  // 3. Booking links for the first course found
  const links = await callTool("get_booking_links", { course_id: first.course_id, lang: "en" });
  console.log(`\nget_booking_links(course_id=${first.course_id}, lang=en) - ${links.bookings.length} places`);
  for (const row of links.bookings) {
    const perNight = row.estimated_krw_per_night ? ` - about ${krw(row.estimated_krw_per_night)} per night` : "";
    console.log(`  [${row.type}] ${row.name} - ${dayLabel(row.days)}${perNight}`);
    const official = row.official_booking_url || row.official_url;
    if (official) console.log(`      official: ${official}`);
    if (row.booking_page) {
      const sellers = Array.isArray(row.sellers) && row.sellers.length ? row.sellers.join(", ") : "listed sellers";
      const affiliate = row.affiliate ? " (affiliate link)" : "";
      console.log(`      sellers: ${sellers}${affiliate} -> ${row.booking_page}`);
    }
  }
  for (const note of links.notes || []) console.log(`  note: ${short(note, 110)}`);
  console.log(`  data_version ${links.data_version}`);

  console.log("\nDone.");
}

main().catch((error) => {
  console.error(`error: ${error.message}`);
  process.exit(1);
});
