---
license: cc-by-4.0
pretty_name: SeoulShelf MCP
language:
  - en
  - ko
  - ja
  - zh
  - es
  - ar
  - fr
  - pt
tags:
  - mcp
  - model-context-protocol
  - remote-mcp
  - travel
  - korea-travel
  - trip-planner
  - korea
  - duty-free
  - customs
---

# SeoulShelf MCP

Free, read-only Model Context Protocol servers for AI trip planning: South Korea travel (24 regions, 270 courses), outbound travel (21 countries, 73 cities, 695 courses), and arrival duty-free and customs rules (17 countries and regions).

This card is documentation for the live MCP servers. No model weights, datasets or place data are hosted on this page.

- Free. No sign-up, no API key, no payment.
- Read-only. 5 tools on 3 live servers.
- 9 languages: English, 한국어, 日本語, 简体中文, 繁體中文, Español, العربية, Français, Português (Brasil).
- Streamable HTTP. Supported MCP protocol versions: `2026-07-28`, `2025-06-18`.
- Costs are estimates in KRW for 2 travellers sharing one room; flights are not included.

## Live servers

| Server | Status | Endpoint | Tools |
|---|---|---|---|
| SeoulShelf (South Korea) | Live | `https://seoulshelf-tools.pages.dev/mcp` | `seoulshelf_search_courses`, `seoulshelf_get_course_detail` |
| TripShelf (travel outside Korea) | Live | `https://tripshelf.pages.dev/mcp` | `tripshelf_search_courses`, `tripshelf_get_course_detail` |
| Entry & Duty-Free Guide | Live | `https://customs-duty-guide.pages.dev/mcp` | `get_duty_free_rules` |
| SeoulShelf MCP — unified endpoint | **[Live]** | `https://tripshelf.pages.dev/mcp/all` | 5 read-only tools in one server |

Setup pages: `https://seoulshelf-tools.pages.dev/connect/`, `https://tripshelf.pages.dev/connect/`, `https://customs-duty-guide.pages.dev/connect/`.
OpenAPI 3.1.0: `/openapi.json` on each site.
Server cards: `/.well-known/mcp/server-card.json` on each site.

## Connect

Claude (web or desktop): Settings › Connectors › Add custom connector › paste the endpoint › sign-in method No sign-in.
ChatGPT (web): Plugins › + › Add custom MCP server › Server URL › No authentication.
Cursor (`~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "seoulshelf": { "url": "https://seoulshelf-tools.pages.dev/mcp" },
    "tripshelf": { "url": "https://tripshelf.pages.dev/mcp" },
    "duty-free": { "url": "https://customs-duty-guide.pages.dev/mcp" }
  }
}
```

Claude Code:

```bash
claude mcp add --transport http seoulshelf https://seoulshelf-tools.pages.dev/mcp
claude mcp add --transport http tripshelf https://tripshelf.pages.dev/mcp
claude mcp add --transport http duty-free https://customs-duty-guide.pages.dev/mcp
claude mcp list
```

## Tools

| Server | Tool | Main arguments | Returns |
|---|---|---|---|
| SeoulShelf | `seoulshelf_search_courses` | `place`, `theme`, `days`, `max_krw_per_person`, `limit`, `lang` | Up to 8 courses with length, themes, estimated cost per person and total, `open_in_app` link |
| SeoulShelf | `seoulshelf_get_course_detail` | `course_id`, `lang` | Day-by-day stops with times, travel mode and minutes, opening hours, official and affiliate booking links, stay, cost breakdown |
| TripShelf | `tripshelf_search_courses` | `place`, `theme`, `days`, `max_krw_per_person`, `no_rental_car`, `limit`, `lang` | Up to 8 courses with length, themes, estimated cost, `open_in_app` link |
| TripShelf | `tripshelf_get_course_detail` | `course_id`, `lang` | Same structure as SeoulShelf |
| Entry & Duty-Free Guide | `get_duty_free_rules` | `to`, `from`, `item`, `lang` | Duty-free allowances, alcohol and tobacco limits, restricted items, arrival or customs form, over-limit rules, VAT refund rules |

SeoulShelf themes (16): `art`, `beach`, `budget`, `culture`, `family`, `first_time`, `food`, `kpop`, `local`, `nature`, `night`, `photo`, `rainy_day`, `shopping`, `slow`, `solo`.
TripShelf themes (17): the same without `kpop`, plus `golf`, `hot_spring`.
`item` for duty-free rules: `all`, `goods`, `alcohol`, `tobacco`, `restricted`, `entry_form`, `tax_refund`.
`lang`: `en`, `ko`, `ja`, `zh-CN`, `zh-TW`, `es`, `ar`, `fr`, `pt`.

## What it covers

- **Step-by-step transit.** Airport rail, subway, bus numbers, limousine buses, transfers, exits and fares; walking, subway, bus, taxi and car minutes and fare for every leg, recalculated for 1–9 travellers. Transit passes with break-even: Climate Card or T-money, Incheon Airport to Seoul, late-night taxi or night bus, Seoul to Busan, Gyeongju or Jeju; TripShelf compares 45 passes in 19 countries.
- **Travel time with the plan following it.** Changing a stop's time moves the following stops; closing-time warnings; slots that cannot be used say why; overlaps ask whether to push later stops or fit the free time.
- **Free-time auto-fill.** "Fill empty slots with recommendations" fills empty slots and leftover windows of 75 minutes or more with a nearby place that is open then (up to 2 extra places per day; last day ends at the airport departure time).
- **Official booking links, not payments.** Official URLs and affiliate booking URLs are labelled. Partners include Klook, Trip.com, Creatrip, GetYourGuide, DiscoverCars and Bounce. The sites take no payment.
- **Departure airport to arrival airport in one view.** Duty-free allowance, customs declaration, VAT refund, airport counters and the order of procedures at your airport and terminal (17 countries and regions; 514 airports listed, 418 with verified locations). Flight delay, cancellation, denied boarding and baggage compensation (EU261, UK261, Korea, US DOT, Canada APPR, Montreal Convention) is on the site's `/flight/` tab.
- **Checklist and form examples.** A five-step to-do checklist from leaving home to arrival home, and arrival and customs form examples filled in field by field in 9 languages.
- **K-pop, K-beauty, K-food.** K-pop (`theme: "kpop"`) and K-food (`theme: "food"`) are live. K-beauty is in progress.
- **Daily changelog.** See CHANGELOG.md.
- **Also in the apps (not MCP tools):** map, taxi and calendar links (Naver Map, KakaoMap, Google Maps, Kakao T, Uber; share link, print/PDF, .ics, Google Calendar); amounts already paid and a live currency converter; foods to avoid (22 ingredients plus vegan, vegetarian, halal and kosher presets); country entry notes, embassies and travel advisories; public holidays; guide pages in 9 languages. The apps support right-to-left Arabic.

## Example

Ask: "Plan a 3-day K-pop trip in Seoul for two people, and tell me what it costs."

`seoulshelf_search_courses` with `{"place":"Seoul","theme":"kpop","days":3,"lang":"en","limit":3}` returns (excerpt):

```json
{
  "matches": 1,
  "courses": [{
    "course_id": "seoul-kpop",
    "title": "Seoul K-pop, Seongsu and Hongdae in two days",
    "days": 2,
    "nights": 1,
    "themes": ["kpop", "shopping"],
    "estimated_cost": { "total_krw": 504900, "per_person_krw": 252450, "total_usd_approx": 377, "travellers": 2 },
    "open_in_app": "https://seoulshelf-tools.pages.dev/?pl=...&lang=en&utm_source=mcp&utm_medium=ai_mcp#board"
  }],
  "notes": ["No 3-day course matches, so the closest lengths are shown."],
  "data_version": "2026-12-29"
}
```

`seoulshelf_get_course_detail` with `{"course_id":"seoul-kpop","lang":"en"}` adds the day-by-day schedule (Bukchon Hanok Village 10:00–11:30, Myeongdong Kyoja 11:50–12:35, 16 min transit, Seongsu cafe street 13:30–14:30, 34 min transit, Hongdae 17:30–20:00 by taxi 32 min; Day 2 Gyeongbokgung, Gwangjang Market, N Seoul Tower, Myeongdong) and the cost breakdown (transport 33,900, food 160,000, accommodation 247,000, admissions 64,000 KRW).

More worked examples (Tokyo 4 days by transit; Japan to Korea duty-free; Paris to Incheon delay; filling a free afternoon) are in the project README.

## Privacy

- Read-only, no sign-in, no API key. No tool writes, books or pays.
- No personal data is asked for or stored; the servers do not see plans saved in the app or chat history.
- Rate limit: 60 requests per minute per client location.
- Responses contain only the requested lookup; raw data files are not served.

## Roadmap

| Status | Item |
|---|---|
| **[Live]** | Unified MCP endpoint — all three tool sets in one server: `https://tripshelf.pages.dev/mcp/all` |
| [In progress] | K-beauty theme (theme tag and courses) |
| [In progress] | Entry & Duty-Free Guide: individual country pages for Italy, Spain, Czechia, Germany, Austria and Portugal (with their major international airports) |
| [In progress] | `/changelog` page on the three sites |
| [Planned] | Short redirect links (`/go/<code>`) for official and booking links |

## Links

- SeoulShelf — https://seoulshelf-tools.pages.dev/
- TripShelf — https://tripshelf.pages.dev/
- Entry & Duty-Free Guide — https://customs-duty-guide.pages.dev/ · Flight compensation — https://customs-duty-guide.pages.dev/flight/
- Repository: https://github.com/CYSCYS14/seoulshelf-mcp
