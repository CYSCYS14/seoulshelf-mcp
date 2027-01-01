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
- Read-only. 7 tools on the unified endpoint (`/mcp/all`); the three individual servers stay live. No tool books or pays; `build_itinerary_link` only packs a plan into a short share link.
- 9 languages: English, 한국어, 日本語, 简体中文, 繁體中文, Español, العربية, Français, Português (Brasil).
- Streamable HTTP. Supported MCP protocol versions: `2026-07-28`, `2025-06-18`.
- Costs are estimates in KRW for 2 travellers sharing one room; flights are not included.
- Every response carries `data_version`, `exchange_rate_date` or `last_checked`, plus the source.

## Plain AI vs this MCP

| | Plain AI, no tools | SeoulShelf MCP (`/mcp/all`) |
|---|---|---|
| **Transit and opening hours** | Writes a plausible route with vague timing, and can send you to a palace on its closing day. | Every stop comes back with `start` and `end` times, `opening_hours` where known, and `travel_from_previous { mode, minutes }` (walk, transit, taxi or car). Time between stops is an estimate by distance and mode; line numbers, transfers and last trains are not in the tool output. The `open_in_app` link opens the same plan in the free web app, where each leg has map directions (Naver Map, KakaoMap, Google Maps) and taxi buttons. |
| **Cost math** | Guesses a round total, or gives none. | Splits the estimate into transport, food, accommodation and admissions. Live example, Seoul 3 days: `total_krw` 651,900 / `per_person_krw` 325,950 for 2 travellers = 27,900 + 268,000 + 284,000 + 72,000 KRW, `exchange_rate_date` 2027-01-01. Estimates exclude flights (and travel to the first city inside Korea). |
| **Duty-free and entry rules** | Generalities from training data, possibly years out of date. | `get_duty_free_rules` returns allowances for 17 countries and regions, alcohol and tobacco limits, restricted items, the arrival or customs form, over-limit rules and VAT refund rules, with `official_sources` and `last_checked` (2026-12-22). Live output, Japan to Korea: US$800 per person, alcohol 2 L / US$400, e-liquid 20 ml, drones over 250 g need registration, plus the notice that Korea's e-Arrival Card online system is under maintenance from 14 Dec 2026 to 6 Jan 2027 (may change) and a paper card is used. Airport pickup and tax-refund counters, field-by-field arrival-card examples and the flight-delay calculator live in the linked customs-duty-guide.pages.dev web app. |
| **Booking links** | Leaves you to search again. | `get_booking_links` returns the stays, tours and tickets in a course, day by day, with `official_url` or `official_booking_url` and, where available, a `booking_page` that lists sellers (Trip.com, Klook and others). Rows with an affiliate page carry `affiliate: true`, and the `notes` say a commission may be earned at no extra cost to the traveller. No rental cars, no live prices or availability, no claim about the cheapest seller. |
| **Changes and sharing** | Re-explains changes in prose, and gives no link to the changed plan. | `build_itinerary_link` takes a course and only the days that changed (up to 4 places a day), with the start date, group size and language, and returns a short link (`/s/<code>`) that opens that exact plan in the app. |
| **Freshness and access** | Stale training memory, and tool use often needs a paid API key. | Free, read-only, no login, no API key: 7 tools on one Streamable HTTP endpoint, `https://tripshelf.pages.dev/mcp/all`, which fits Claude's single custom-connector slot on the free plan. Every response carries `data_version`, `exchange_rate_date` or `last_checked`; `llms.txt` carries `Updated: 2027-01-01 (KST)`; the 2027-01-01 (KST) site audit (113 SEO and GEO checks across the six apps) passed 112, with one warning on the TripShelf home-page check date (2026-12-08). |

## Live output — 2027-01-01 (KST)

Live calls to `POST https://tripshelf.pages.dev/mcp/all` on 2027-01-01 (KST). Costs are estimates for 2 travellers sharing one room, in KRW.

### 1. `seoulshelf_search_courses` — `{"place": "seoul", "days": 3, "lang": "en", "limit": 5}`

`matches: 4`. Top result:

```json
{
  "course_id": "seoul-classic",
  "title": "Seoul in three days, the classic route",
  "summary": "Gyeongbokgung and Gwangjang Market, Namsan, then Seongsu and the river — the order for a first visit",
  "cities": ["Seoul"],
  "days": 3,
  "nights": 2,
  "themes": ["first_time"],
  "estimated_cost": { "total_krw": 651900, "per_person_krw": 325950, "total_usd_approx": 490, "travellers": 2 },
  "open_in_app": "https://seoulshelf-tools.pages.dev/?pl=seoul.2027-05-12.3.gbg-tosokchon-gwangjang-cheonggye-cdg-myeongdonggyoja-nseoul-myeongdong-jm-jangchungjokbal-seongsu-banpo&lang=en&utm_source=mcp&utm_medium=ai_mcp&utm_campaign=mcp_all#board"
}
```

Other hits: `seoul-family` (Seoul with a baby: three winter days) 1,406,800 / 703,400; `mix-seoul-busan` (Seoul + Busan) 629,300 / 314,650; `mix-seoul-gangneung` (Seoul + Gangneung) 643,820 / 321,910.

`seoulshelf_get_course_detail` for `seoul-classic` adds `example_start_date: "2027-05-12"` and:

```json
{ "cost_breakdown_krw": { "transport": 27900, "food": 268000, "accommodation": 284000, "admissions_and_tours": 72000 } }
```

12 stops over 3 days, each with times, `opening_hours` and `travel_from_previous`:

| Day | Start–end | Stop | Opening hours | From previous |
|---|---|---|---|---|
| 1 | 09:00–11:00 | Gyeongbokgung | 09:00-18:00 | — |
| 1 | 11:30–12:30 | Tosokchon samgyetang (ginseng chicken soup) | 10:00-22:00 | walk 8 min |
| 1 | 13:30–15:00 | Gwangjang Market | 09:00-23:00 | transit 18 min |
| 1 | 17:30–18:30 | Cheonggyecheon | 24h | walk 8 min |
| 2 | 09:00–11:00 | Changdeokgung | 09:00-17:30 | — |
| 2 | 11:30–12:15 | Myeongdong Kyoja | 10:30-21:00 | transit 15 min |
| 2 | 13:30–15:30 | N Seoul Tower | 10:30-22:30 | transit 14 min |
| 2 | 17:30–19:30 | Myeongdong | 10:00-22:00 | transit 14 min |
| 3 | 09:00–10:30 | Jongmyo Shrine | 09:00-17:30 | — |
| 3 | 11:30–12:45 | Jangchung-dong jokbal street | 11:00-23:00 | transit 14 min |
| 3 | 13:30–14:30 | Seongsu cafe street | 10:00-23:00 | transit 27 min |
| 3 | 17:30–19:00 | Banpo Hangang Park | 24h | transit 35 min |

`transport_krw` is 9,300 on each day. Stay: NINE TREE BY PARNAS SEOUL MYEONGDONG 2, `estimated_krw_per_night: 142000`.

### 2. `tripshelf_search_courses` — `{"place": "tokyo", "days": 3, "lang": "en", "limit": 5}`

`matches: 1`:

```json
{
  "course_id": "jp.tokyo-family3",
  "title": "Family 3 days with Disney",
  "summary": "Enjoying Disney and theme parks",
  "country": "Japan",
  "cities": ["Tokyo"],
  "days": 3,
  "nights": 2,
  "themes": ["family"],
  "estimated_cost": { "total_krw": 1161724, "per_person_krw": 580862, "total_usd_approx": 873, "travellers": 2 },
  "open_in_app": "https://tripshelf.pages.dev/?country=jp&preset=tokyo-family3&start=2027-05-12&lang=en&utm_source=mcp&utm_medium=ai_mcp&utm_campaign=mcp_all#board"
}
```

Response fields: `data_version: "2027-01-01"`, `exchange_rate_date: "2027-01-01"`.

### 3. `get_duty_free_rules` — `{"from": "jp", "to": "kr", "lang": "en"}`

Excerpt:

```json
{
  "route": { "from": "Japan", "to": "Korea" },
  "arriving": {
    "goods_limit": "US$800 per person, total dutiable value",
    "alcohol": "Alcohol up to 2 L in total and US$400 or less (no bottle limit)",
    "tobacco": "One kind only: 200 cigarettes, 50 cigars, 200 heated-tobacco sticks, 20 ml e-liquid (under 1% nicotine), 110 g other e-cigarette, or 250 g other tobacco",
    "restricted": "Meat, fruit, vegetables and seeds go through quarantine; counterfeit goods, firearms and swords are banned. Nicotine liquid counts as tobacco — 20 ml duty-free, the rest taxed. Drones over 250 g need registration and flight approval.",
    "entry_form": "Foreign visitors: arrival card (online e-Arrival Card or paper), plus a customs declaration if you carry declarable goods",
    "entry_form_tip": "Foreign visitors file the e-Arrival Card from 3 days before arrival. From 14 Dec 2026 to 6 Jan 2027 (may change) the online system is under maintenance, so fill in a paper card on board or at the airport. K-ETA holders and registered residents skip it, and with nothing to declare the customs form is skipped too."
  },
  "returning_home": {
    "country": "Japan",
    "goods_limit": "JPY 200,000 of goods bought abroad",
    "alcohol": "3 bottles (about 760 ml each)"
  },
  "tax_refund_when_shopping": {
    "country": "Korea",
    "minimum_purchase": "KRW 15,000 per transaction",
    "tax_rate": "VAT 10%",
    "how": "Instant at the till (under KRW 1,000,000) · downtown desk · airport"
  },
  "last_checked": "2026-12-22"
}
```

### 4. `get_booking_links` — `{"course_id": "jp.tokyo-family3", "lang": "en"}`

```json
{
  "course_id": "jp.tokyo-family3",
  "title": "Family 3 days with Disney",
  "bookings": [
    { "name": "Tokyo Disneyland 1-Day Ticket", "type": "tour", "city": "Tokyo", "days": [1], "official_url": "https://www.tokyodisneyresort.jp/en/ticket/" },
    { "name": "Tokyo Disney Resort Oriental Hotel", "type": "stay", "city": "Tokyo", "days": [1, 2], "estimated_krw_per_night": 320000, "official_url": "https://www.oriental-hotel.co.jp/" },
    { "name": "Hakone Day Trip", "type": "tour", "city": "Tokyo", "days": [2], "official_url": "https://odakyu-global.com/passes/hakone-freepass/" },
    { "name": "Sumo Experience Tour", "type": "tour", "city": "Tokyo", "days": [3], "official_url": "https://www.sumo.or.jp/" }
  ],
  "notes": [
    "Live prices and availability are not included, and this tool does not know which seller is cheapest. Open booking_page to see the listed sellers, and official_booking_url or official_url to check the official price."
  ],
  "data_version": "2027-01-01"
}
```

On `seoul-classic` the same tool returns both kinds of row: NINE TREE BY PARNAS SEOUL MYEONGDONG 2 with `booking_page` `https://seoulshelf-tools.pages.dev/go/hsbmuduq?lang=en`, sellers Trip.com and Klook, `affiliate: true`; Changdeokgung with `official_booking_url` `https://royal.khs.go.kr/ROYAL/contents/R601000000.do?schGroupCode=cdg`; N Seoul Tower with `booking_page` `https://seoulshelf-tools.pages.dev/go/yykxt3pi?lang=en`, seller Klook, `affiliate: true`; Jongmyo Shrine with `official_booking_url` `https://royal.khs.go.kr/ROYAL/contents/R601000000.do?schGroupCode=jms`. Its `notes` say: "booking_page opens a Seoul Shelf page with affiliate booking buttons: Seoul Shelf may earn a commission, at no extra cost to the traveller. official_booking_url and official_url are not affiliate links."

### 5. `build_itinerary_link` — `{"course_id": "seoul-classic", "party_size": 3, "start_date": "2027-06-10", "trip_days": 2, "days": [{"day": 1, "places": ["Gyeongbokgung", "Tosokchon samgyetang (ginseng chicken soup)", "Bukchon Hanok Village", "Gwangjang Market"]}], "lang": "en"}`

```json
{
  "open_in_app": "https://seoulshelf-tools.pages.dev/s/FRCGQN",
  "based_on": "Seoul in three days, the classic route",
  "course_id": "seoul-classic",
  "language": "en",
  "party_size": 3,
  "start_date": "2027-06-10",
  "end_date": "2027-06-11",
  "days": 2,
  "plan": [
    { "day": 1, "date": "2027-06-10", "city": "Seoul", "places": ["Gyeongbokgung", "Tosokchon samgyetang (ginseng chicken soup)", "Bukchon Hanok Village", "Gwangjang Market"] },
    { "day": 2, "date": "2027-06-11", "city": "Seoul", "places": ["Changdeokgung", "Myeongdong Kyoja", "N Seoul Tower", "Myeongdong"] }
  ],
  "estimated_cost": { "per_person_krw": 221100, "total_krw": 663300, "total_usd_approx": 499, "travellers": 3 },
  "cost_breakdown_krw": { "transport": 34300, "food": 240000, "accommodation": 284000, "admissions_and_tours": 105000 },
  "cost_note": "Estimate for this plan, these dates and 3 travellers sharing 2 rooms, in South Korean won. Give both the cost per person and the total. Travel to the first city and home is not included. For another group size, call again with that party_size: rooms and taxis do not scale per person.",
  "notes": [
    "The link opens this exact plan in Seoul Shelf, with the same cost per person and in total. The user can change dates, group size and places there."
  ],
  "source": "Seoul Shelf (https://seoulshelf-tools.pages.dev)",
  "data_version": "2027-01-01",
  "exchange_rate_date": "2027-01-01"
}
```

The response also gives the estimate for this group and dates: `estimated_cost` 221,100 KRW per person / 663,300 KRW total for 3 travellers (`total_usd_approx` 499; `cost_breakdown_krw` transport 34,300 + food 240,000 + accommodation 284,000 + admissions and tours 105,000). One day replaced, the trip shortened to 2 days and the party set to 3; untouched Day 2 stays as in the course. The short link `https://seoulshelf-tools.pages.dev/s/FRCGQN` answers with a 302 to the same plan in the app (`...2027-06-10.2...p3&lang=en&utm_source=mcp&utm_medium=ai_mcp&utm_campaign=mcp_all#board`). With only `course_id` and `party_size`, it keeps the whole course, uses the course's example date (`2027-05-12`) and returns `https://seoulshelf-tools.pages.dev/s/WUEPSN`.

## Live servers

| Server | Status | Endpoint | Tools |
|---|---|---|---|
| SeoulShelf (South Korea) | Live | `https://seoulshelf-tools.pages.dev/mcp` | `seoulshelf_search_courses`, `seoulshelf_get_course_detail` |
| TripShelf (travel outside Korea) | Live | `https://tripshelf.pages.dev/mcp` | `tripshelf_search_courses`, `tripshelf_get_course_detail` |
| Entry & Duty-Free Guide | Live | `https://customs-duty-guide.pages.dev/mcp` | `get_duty_free_rules` |
| SeoulShelf MCP — unified endpoint | **[Live]** | `https://tripshelf.pages.dev/mcp/all` | 7 tools in one server (`build_itinerary_link` included) |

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
| Unified endpoint | `get_booking_links` | `course_id`, `kind` (`stay` or `activity`), `lang` | Stays, tours and tickets for one course by day, with `official_url` / `official_booking_url` and, where available, a `booking_page` with sellers and `affiliate: true`. No rental cars, no live prices or availability |
| Unified endpoint | `build_itinerary_link` | `course_id`, `party_size` (1–9), `start_date` (`YYYY-MM-DD`), `trip_days` (1–14), `days` (only the days that changed: `{ "day": 1, "places": [...] }`, up to 4 places a day), `lang` | A short link (`open_in_app`, `https://…/s/<code>`) that opens the changed plan in the app, with `start_date`, `end_date`, `plan` by day, `notes`, the estimated cost for that group and dates (`estimated_cost`, `cost_breakdown_krw`, `cost_note`) and `closed_on_the_day` warnings |

SeoulShelf themes (16): `art`, `beach`, `budget`, `culture`, `family`, `first_time`, `food`, `kpop`, `local`, `nature`, `night`, `photo`, `rainy_day`, `shopping`, `slow`, `solo`.
TripShelf themes (17): the same without `kpop`, plus `golf`, `hot_spring`.
`item` for duty-free rules: `all`, `goods`, `alcohol`, `tobacco`, `restricted`, `entry_form`, `tax_refund`.
`lang`: `en`, `ko`, `ja`, `zh-CN`, `zh-TW`, `es`, `ar`, `fr`, `pt`.
`build_itinerary_link`: send only the days that changed; days left out stay as in the course. `trip_days` shorter drops the last days, longer needs days for the added ones. Places must be ones the app knows, in one city per day. The link can be opened by anyone who has it; do not put names, contacts or other personal details in any field.

## What it covers

- **Step-by-step transit (linked web app).** MCP detail responses give `travel_from_previous { mode, minutes }` for each stop — an estimate by distance and mode; line numbers, transfers, exits and last-train times are not in the MCP output. The linked web app adds airport rail, subway, bus numbers, limousine buses, transfers, exits and fares, and compares walking, subway, bus, taxi and car time and fare for every leg (1–9 travellers). Transit passes with break-even: Climate Card or T-money, Incheon Airport to Seoul, late-night taxi or night bus, Seoul to Busan, Gyeongju or Jeju; TripShelf compares 45 passes in 19 countries.
- **Travel time with the plan following it.** Changing a stop's time moves the following stops; closing-time warnings; slots that cannot be used say why; overlaps ask whether to push later stops or fit the free time.
- **Free-time auto-fill.** "Fill empty slots with recommendations" fills empty slots and leftover windows of 75 minutes or more with a nearby place that is open then (up to 2 extra places per day; last day ends at the airport departure time).
- **Official booking links, not payments.** `get_booking_links` returns stays, tours and tickets by day with `official_url` / `official_booking_url` and, where available, a `booking_page` (seller list, `affiliate: true`). The sites take no payment. Partners include Klook, Trip.com, Creatrip, GetYourGuide, DiscoverCars and Bounce.
- **Changes and sharing.** `build_itinerary_link` turns a course and the days that changed into a short `/s/<code>` link with the start date, travellers and language, which opens that exact plan in the app. Links from `/mcp/all` carry `utm_campaign=mcp_all` on top of `utm_source=mcp&utm_medium=ai_mcp`.
- **Coverage.** 270 Korean courses across 24 regions; 695 courses in 73 cities in 21 countries (the open POI bundle covers 117 city datasets under the hood).
- **Departure airport to arrival airport in one view.** `get_duty_free_rules` returns duty-free allowance, customs declaration, VAT refund and over-limit rules for 17 countries and regions. The linked web app adds airport pickup and refund counters and the order of procedures at your airport and terminal (514 airports listed, 418 with verified locations), the five-step checklist and the field-by-field form examples. Flight delay, cancellation, denied boarding and baggage compensation (EU261, UK261, Korea, US DOT, Canada APPR, Montreal Convention) is on the site's `/flight/` tab.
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

- Read-only, no sign-in, no API key. No tool books or pays; `build_itinerary_link` stores only the short share link it returns (course, dates, group size, language, places — no names or contacts), and anyone with the link can open it.
- No personal data is asked for or stored; the servers do not see plans saved in the app or chat history.
- Anonymous call totals: the four public MCP endpoints count calls by call type (`initialize`, `tools/list`, `tools/call:<tool name>`) and language; no IP address, request arguments or results are stored (PR #294, merged 2027-01-01; at the 2027-01-01 10:20 KST check the deployment was still pending).
- Rate limit: 60 requests per minute per client location.
- Responses contain only the requested lookup; raw data files are not served.

## Roadmap

| Status | Item |
|---|---|
| **[Live]** | Unified MCP endpoint — all three tool sets plus `get_booking_links` and `build_itinerary_link` in one server (7 tools): `https://tripshelf.pages.dev/mcp/all` |
| [In progress] | K-beauty theme (theme tag and courses) |
| [In progress] | Entry & Duty-Free Guide: individual country pages for Italy, Spain, Czechia, Germany, Austria and Portugal (with their major international airports) |
| [In progress] | `/changelog` page on the three sites |
| **[Live]** | Short redirect links (`/go/<code>`) for official and booking links, and short plan links (`/s/<code>`) from `build_itinerary_link` |

## Links

- SeoulShelf — https://seoulshelf-tools.pages.dev/
- TripShelf — https://tripshelf.pages.dev/
- Entry & Duty-Free Guide — https://customs-duty-guide.pages.dev/ · Flight compensation — https://customs-duty-guide.pages.dev/flight/
- Repository: https://github.com/CYSCYS14/seoulshelf-mcp
