# Changelog

Traveller-visible changes to SeoulShelf, TripShelf, Entry & Duty-Free Guide and their MCP servers.

Only things a traveller can notice are listed: new regions, cities and courses; changed duty-free rules, fares and exchange rates; replaced broken booking links; fixed errors. Internal code, infrastructure, security and operations notes are not listed.
One to three lines per day, date in KST (Asia/Seoul). The same entries are planned to appear at `/changelog` on the three sites (in progress).

## 2026-12-29

- SeoulShelf, TripShelf and Entry & Duty-Free Guide opened public, read-only MCP servers (`/mcp`) and OpenAPI descriptions (`/openapi.json`), with setup pages at `/connect/` in 9 languages and an "AI에 연결하기 / Connect to your AI" menu item on the three sites. Links returned by the MCP carry `utm_source=mcp&utm_medium=ai_mcp`.
- TripShelf: a plan link received from an AI now opens the same plan with the same dates, times and total. 55 official website links that were dead or led to domain or gambling pages were fixed: 32 now open the new official page, and 23 whose new address could not be found were removed (the places stay listed).
- Added `/.well-known/mcp/server-card.json` and `/.well-known/ai-catalog.json` to the three sites so MCP directories can list the servers.

---

## How entries are written

- Heading: `## YYYY-MM-DD` (KST).
- One to three bullets per day.
- Each bullet says what changed, which app (SeoulShelf, TripShelf, Entry & Duty-Free Guide), and where a traveller sees it.
- Allowed: new or removed regions, cities and courses; changed duty-free allowances, customs rules, fares, opening hours and exchange rates; replaced broken or wrong booking links; fixed errors in times, costs, translations or forms; new tools or pages.
- Not allowed: personal data, names, email addresses, tokens, API keys, internal URLs, infrastructure notes, deployment details.
