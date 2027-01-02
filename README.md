# SeoulShelf MCP

**Free, read-only MCP servers that let an AI assistant plan a trip from the same data as the SeoulShelf trip planners: day-by-day schedules with estimated travel time and mode between stops, cost breakdowns, official and booking links, and the duty-free and customs rules for the way there and back.**

**[Shelf Travel SDK 0.5.0](sdk/)** · Build a travel UI or chatbot with JavaScript and TypeScript declarations. [Live playground (EN / 日本語 / ES)](https://cyscys14.github.io/seoulshelf-mcp/) · [Demo source](sdk/demo.html) · [Node.js example](sdk/examples/chatbot.mjs) · [한국어](sdk/README.ko.md)

SeoulShelf MCP is the public Model Context Protocol layer of three free web apps:

| App | What it plans | Site |
|---|---|---|
| **SeoulShelf** | Trips inside South Korea | https://seoulshelf-tools.pages.dev/ |
| **TripShelf** | Trips outside Korea | https://tripshelf.pages.dev/ |
| **Entry & Duty-Free Guide** | Duty-free allowances, customs declaration, tax refund, and flight delay compensation | https://customs-duty-guide.pages.dev/ |

- Free. No sign-up, no API key, no payment.
- Read-only. 7 tools on one endpoint (`/mcp/all`); the three individual servers stay live. Nothing on a trip, account or booking is changed; `build_itinerary_link` only packs a plan into a short share link.
- 9 languages: English, 한국어, 日本語, 简体中文, 繁體中文, Español, العربية (right-to-left), Français, Português (Brasil).
- Streamable HTTP. Supported MCP protocol versions: `2026-07-28` and `2025-06-18`.
- Every cost is an estimate in South Korean won for 2 travellers sharing one room; flights are not included.
- Opening hours, fares and rules change. Every response carries `data_version`, `last_checked` or `exchange_rate_date`, and links to the source.

---

## Why attach this MCP instead of asking plain AI?

| | Plain AI, no tools | SeoulShelf MCP (`/mcp/all`) |
|---|---|---|
| **Transit and opening hours** | Writes a plausible route with vague timing, and can send you to a palace on its closing day. | Every stop comes back with `start` and `end` times, `opening_hours` where known, and `travel_from_previous { mode, minutes }` (walk, transit, taxi or car). Time between stops is an estimate by distance and mode; line numbers, transfers and last trains are not in the tool output. The `open_in_app` link opens the same plan in the free web app, where each leg has map directions (Naver Map, KakaoMap, Google Maps) and taxi buttons. |
| **Cost math** | Guesses a round total, or gives none. | Splits the estimate into transport, food, accommodation and admissions. Live example, Seoul 3 days: `total_krw` 651,900 / `per_person_krw` 325,950 for 2 travellers = 27,900 + 268,000 + 284,000 + 72,000 KRW, `exchange_rate_date` 2027-01-01. Estimates exclude flights (and travel to the first city inside Korea). |
| **Duty-free and entry rules** | Generalities from training data, possibly years out of date. | `get_duty_free_rules` returns allowances for 17 countries and regions, alcohol and tobacco limits, restricted items, the arrival or customs form, over-limit rules and VAT refund rules, with `official_sources` and `last_checked` (2026-12-22). Live output, Japan to Korea: US$800 per person, alcohol 2 L / US$400, e-liquid 20 ml, drones over 250 g need registration, plus the notice that Korea's e-Arrival Card online system is under maintenance from 14 Dec 2026 to 6 Jan 2027 (may change) and a paper card is used. Airport pickup and tax-refund counters, field-by-field arrival-card examples and the flight-delay calculator live in the linked customs-duty-guide.pages.dev web app. |
| **Booking links** | Leaves you to search again. | `get_booking_links` returns the stays, tours and tickets in a course, day by day, with `official_url` or `official_booking_url` and, where available, a `booking_page` that lists sellers (Trip.com, Klook and others). Rows with an affiliate page carry `affiliate: true`, and the `notes` say a commission may be earned at no extra cost to the traveller. No rental cars, no live prices or availability, no claim about the cheapest seller. |
| **Changes and sharing** | Re-explains changes in prose, and gives no link to the changed plan. | `build_itinerary_link` takes a course and only the days that changed (up to 4 places a day), with the start date, group size and language, and returns a short link (`/s/<code>`) that opens that exact plan in the app. |
| **Freshness and access** | Stale training memory, and tool use often needs a paid API key. | Free, read-only, no login, no API key: 7 tools on one Streamable HTTP endpoint, `https://tripshelf.pages.dev/mcp/all`, which fits Claude's single custom-connector slot on the free plan. Every response carries `data_version`, `exchange_rate_date` or `last_checked`; `llms.txt` carries `Updated: 2027-01-01 (KST)`; the 2027-01-01 (KST) site audit (113 SEO and GEO checks across the six apps) passed 112, with one warning on the TripShelf home-page check date (2026-12-08). |

Everything below is live output from `POST https://tripshelf.pages.dev/mcp/all` on 2027-01-01 (KST). Costs are estimates for 2 travellers sharing one room, in KRW.

---

## Live tool output — 2027-01-01 (KST)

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
  "estimated_cost": {
    "total_krw": 651900,
    "per_person_krw": 325950,
    "total_usd_approx": 490,
    "travellers": 2
  },
  "open_in_app": "https://seoulshelf-tools.pages.dev/?pl=seoul.2027-05-12.3.gbg-tosokchon-gwangjang-cheonggye-cdg-myeongdonggyoja-nseoul-myeongdong-jm-jangchungjokbal-seongsu-banpo&lang=en&utm_source=mcp&utm_medium=ai_mcp&utm_campaign=mcp_all#board"
}
```

The other three hits in the same response:

| `course_id` | Title | `total_krw` | `per_person_krw` |
|---|---|---|---|
| `seoul-family` | Seoul with a baby: three winter days | 1,406,800 | 703,400 |
| `mix-seoul-busan` | Seoul + Busan | 629,300 | 314,650 |
| `mix-seoul-gangneung` | Seoul + Gangneung | 643,820 | 321,910 |

`seoulshelf_get_course_detail` for `seoul-classic` (`{"course_id": "seoul-classic", "lang": "en"}`) adds `example_start_date: "2027-05-12"` and:

```json
{
  "cost_breakdown_krw": {
    "transport": 27900,
    "food": 268000,
    "accommodation": 284000,
    "admissions_and_tours": 72000
  }
}
```

and 12 stops across 3 days, each with times, `opening_hours` and `travel_from_previous`:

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
  "estimated_cost": {
    "total_krw": 1161724,
    "per_person_krw": 580862,
    "total_usd_approx": 873,
    "travellers": 2
  },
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
    "alcohol": "3 bottles (about 760 ml each)",
    "entry_form": "Register immigration and customs in Visit Japan Web, or use the paper form on board"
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

The same tool on `seoul-classic` returned both kinds of row side by side:

| Name | Type | Days | Link fields |
|---|---|---|---|
| NINE TREE BY PARNAS SEOUL MYEONGDONG 2 | stay | 1, 2 | `booking_page` `https://seoulshelf-tools.pages.dev/go/hsbmuduq?lang=en`, sellers Trip.com, Klook, `affiliate: true`, `estimated_krw_per_night: 142000` |
| Changdeokgung | sight | 2 | `official_booking_url` `https://royal.khs.go.kr/ROYAL/contents/R601000000.do?schGroupCode=cdg` |
| N Seoul Tower | sight | 2 | `booking_page` `https://seoulshelf-tools.pages.dev/go/yykxt3pi?lang=en`, seller Klook, `affiliate: true` |
| Jongmyo Shrine | sight | 3 | `official_booking_url` `https://royal.khs.go.kr/ROYAL/contents/R601000000.do?schGroupCode=jms` |

Its `notes` say: "booking_page opens a Seoul Shelf page with affiliate booking buttons: Seoul Shelf may earn a commission, at no extra cost to the traveller. official_booking_url and official_url are not affiliate links."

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
    {
      "day": 1,
      "date": "2027-06-10",
      "city": "Seoul",
      "places": [
        "Gyeongbokgung",
        "Tosokchon samgyetang (ginseng chicken soup)",
        "Bukchon Hanok Village",
        "Gwangjang Market"
      ]
    },
    {
      "day": 2,
      "date": "2027-06-11",
      "city": "Seoul",
      "places": [
        "Changdeokgung",
        "Myeongdong Kyoja",
        "N Seoul Tower",
        "Myeongdong"
      ]
    }
  ],
  "estimated_cost": {
    "per_person_krw": 221100,
    "total_krw": 663300,
    "total_usd_approx": 499,
    "travellers": 3
  },
  "cost_breakdown_krw": {
    "transport": 34300,
    "food": 240000,
    "accommodation": 284000,
    "admissions_and_tours": 105000
  },
  "cost_note": "Estimate for this plan, these dates and 3 travellers sharing 2 rooms, in South Korean won. Give both the cost per person and the total. Travel to the first city and home is not included. For another group size, call again with that party_size: rooms and taxis do not scale per person.",
  "notes": [
    "The link opens this exact plan in Seoul Shelf, with the same cost per person and in total. The user can change dates, group size and places there."
  ],
  "source": "Seoul Shelf (https://seoulshelf-tools.pages.dev)",
  "data_version": "2027-01-01",
  "exchange_rate_date": "2027-01-01"
}
```

One day replaced (Day 1 gets Bukchon Hanok Village and Gwangjang Market), the trip shortened to 2 days and the party set to 3. Untouched Day 2 stays as in the course; the trip runs 2027-06-10 to 2027-06-11. The response also gives the estimate for this group and dates: `estimated_cost` 221,100 KRW per person / 663,300 KRW total for 3 travellers (`total_usd_approx` 499; `cost_breakdown_krw` transport 34,300 + food 240,000 + accommodation 284,000 + admissions and tours 105,000). The returned `open_in_app` is the short link `https://seoulshelf-tools.pages.dev/s/FRCGQN`, which answers with a 302 to the same plan in the app (`...2027-06-10.2...p3&lang=en&utm_source=mcp&utm_medium=ai_mcp&utm_campaign=mcp_all#board`).

Called with only `course_id` and `party_size`, it keeps the whole course, uses the course's example date (`2027-05-12`) and returns `https://seoulshelf-tools.pages.dev/s/WUEPSN`; the `notes` say to ask the user for the real date and call again.

---

## Servers

| # | Server | Status | Endpoint | Tools |
|---|---|---|---|---|
| 1 | **SeoulShelf** (South Korea) | Live | `https://seoulshelf-tools.pages.dev/mcp` | `seoulshelf_search_courses`, `seoulshelf_get_course_detail` |
| 2 | **TripShelf** (travel outside Korea) | Live | `https://tripshelf.pages.dev/mcp` | `tripshelf_search_courses`, `tripshelf_get_course_detail` |
| 3 | **Entry & Duty-Free Guide** | Live | `https://customs-duty-guide.pages.dev/mcp` | `get_duty_free_rules` |
| 4 | **SeoulShelf MCP — unified endpoint** | **[Live]** | `https://tripshelf.pages.dev/mcp/all` | 7 tools in one server (`build_itinerary_link` included) |

Each live server also publishes:

| Site | OpenAPI 3.1.0 | Setup guide | llms.txt | Server card |
|---|---|---|---|---|
| SeoulShelf | https://seoulshelf-tools.pages.dev/openapi.json | https://seoulshelf-tools.pages.dev/connect/ | https://seoulshelf-tools.pages.dev/llms.txt | https://seoulshelf-tools.pages.dev/.well-known/mcp/server-card.json |
| TripShelf | https://tripshelf.pages.dev/openapi.json | https://tripshelf.pages.dev/connect/ | https://tripshelf.pages.dev/llms.txt | https://tripshelf.pages.dev/.well-known/mcp/server-card.json |
| Entry & Duty-Free Guide | https://customs-duty-guide.pages.dev/openapi.json | https://customs-duty-guide.pages.dev/connect/ | https://customs-duty-guide.pages.dev/llms.txt | https://customs-duty-guide.pages.dev/.well-known/mcp/server-card.json |

The OpenAPI description covers the same lookups at `/api/open/courses`, `/api/open/courses/{course_id}` (SeoulShelf, TripShelf) and `/api/open/duty-free` (Entry & Duty-Free Guide).

All three servers are listed on Glama: [SeoulShelf](https://glama.ai/mcp/connectors/dev.pages.seoulshelf-tools/seoul-shelf) · [TripShelf](https://glama.ai/mcp/connectors/dev.pages.tripshelf/trip-shelf) · [Entry & Duty-Free Guide](https://glama.ai/mcp/connectors/dev.pages.customs-duty-guide/customs-duty-guide).

---

## Connect in one minute

The `/connect/` pages walk through Claude, ChatGPT, Cursor and Claude Code in 9 languages, with a "try it now" button.

**Claude (web and desktop)** — Settings › Connectors › Add custom connector. Paste the server URL. Sign-in method: **No sign-in**. The free Claude plan allows one custom connector.

**ChatGPT (web)** — Plugins › + › Add custom MCP server. Put the server URL in Server URL and choose No authentication.

**Cursor** — add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "seoulshelf": { "url": "https://seoulshelf-tools.pages.dev/mcp" },
    "tripshelf": { "url": "https://tripshelf.pages.dev/mcp" },
    "duty-free": { "url": "https://customs-duty-guide.pages.dev/mcp" }
  }
}
```

**Claude Code**

```bash
claude mcp add --transport http seoulshelf https://seoulshelf-tools.pages.dev/mcp
claude mcp add --transport http tripshelf https://tripshelf.pages.dev/mcp
claude mcp add --transport http duty-free https://customs-duty-guide.pages.dev/mcp
claude mcp list
```

---

## Tools

### SeoulShelf

| Tool | Arguments | Returns |
|---|---|---|
| `seoulshelf_search_courses` | `place`, `theme`, `days` (1–14), `max_krw_per_person`, `limit` (1–8, default 5), `lang` | Up to 8 ready-made courses (of 270) with length, themes, estimated cost per person and in total, and an `open_in_app` link |
| `seoulshelf_get_course_detail` | `course_id`, `lang` | Every stop with start and end times, travel mode and minutes from the previous stop, opening hours, official and affiliate booking links, where to stay, and a cost breakdown for 2 travellers |

`theme` (16 values): `art`, `beach`, `budget`, `culture`, `family`, `first_time`, `food`, `kpop`, `local`, `nature`, `night`, `photo`, `rainy_day`, `shopping`, `slow`, `solo`.

### TripShelf

| Tool | Arguments | Returns |
|---|---|---|
| `tripshelf_search_courses` | `place`, `theme`, `days` (1–14), `max_krw_per_person`, `no_rental_car`, `limit` (1–8, default 5), `lang` | Up to 8 ready-made courses (of 695, 21 countries, 73 cities) with length, themes, estimated cost, and an `open_in_app` link |
| `tripshelf_get_course_detail` | `course_id`, `lang` | Same structure as SeoulShelf: stops, times, travel mode and minutes, opening hours, booking links, stay, cost breakdown |

`theme` (17 values): the 16 above without `kpop`, plus `golf` and `hot_spring`.
`no_rental_car: true` leaves out courses that include rental-car days.

### Entry & Duty-Free Guide

| Tool | Arguments | Returns |
|---|---|---|
| `get_duty_free_rules` | `to` (required), `from` (optional), `item`, `lang` | Duty-free allowances for the destination and for the way home, alcohol and tobacco limits, restricted items, the arrival or customs form, what happens over the limit, and the VAT refund rules for shopping |

`item`: `all` (default), `goods`, `alcohol`, `tobacco`, `restricted`, `entry_form`, `tax_refund`.
`to` is the country being visited; `from` is the country the traveller lives in and returns to. Leave `from` out to get only the arrival rules.

### Booking links (unified endpoint)

| Tool | Arguments | Returns |
|---|---|---|
| `get_booking_links` | `course_id`, `kind` (`stay` or `activity`), `lang` | For one course from SeoulShelf or TripShelf: the stays, tours and tickets it uses, by day, with `official_url` or `official_booking_url` and, where present, a `booking_page` with the listed sellers and `affiliate: true`. Stays, tours and tickets only; no rental cars, no live prices or availability. |

`kind` is optional: `stay` returns accommodation rows only, `activity` returns tours, tickets and restaurants only. Leave it out for both.

### Itinerary link (unified endpoint)

| Tool | Arguments | Returns |
|---|---|---|
| `build_itinerary_link` | `course_id`, `party_size` (1–9), `start_date` (`YYYY-MM-DD`), `trip_days` (1–14), `days` (only the days that changed: `{ "day": 1, "places": [...] }`, up to 4 places a day, at most 14 days), `lang` | A short link (`open_in_app`, `https://…/s/<code>`) that opens the changed plan in the app, with the resolved `start_date` and `end_date`, `plan` (each day's city and places in visiting order), `notes`, the estimate for that group and dates (`estimated_cost`, `cost_breakdown_krw`, `cost_note`), and `closed_on_the_day` warnings where a place is shut on the chosen date |

Start from a `course_id` returned by `seoulshelf_search_courses` or `tripshelf_search_courses` and send only the days that changed; days left out stay as in the course. `trip_days` shorter drops the last days, longer needs days for the added ones. `party_size` is the number of travellers (ask the user when not stated). Places must be ones the app knows (names from `get_course_detail` work, in any supported language), all in one city per day. The link can be opened by anyone who has it: tell the user, and do not put names, contacts or other personal details in any field.

`lang` on all tools: `en`, `ko`, `ja`, `zh-CN`, `zh-TW`, `es`, `ar`, `fr`, `pt`.

Give `place`, `theme` or both to the search tools; `place` works in any of the 9 languages (`Seoul`, `서울`, `Tokyo`, `도쿄`, `東京`). `days`, `max_krw_per_person`, `no_rental_car` and `limit` are optional; with neither a place nor a theme the tool answers with the list of covered places.

### What a response contains

Every cost comes as three numbers: `total_krw` for 2 travellers sharing one room, `per_person_krw` and `total_usd_approx`, with `travellers: 2` and `exchange_rate_date`. Each response carries `data_version` (SeoulShelf, TripShelf) or `last_checked` (Entry & Duty-Free Guide), a `source` line and official links. The `notes` field says when a length or theme was substituted, that prices are estimates, and that `affiliate_booking_urls` are affiliate links.

### What the links in a response do

Every result carries an `open_in_app` URL. It opens the same course or route in the free web app, where dates, group size and stops can be changed. Links from the MCP carry `utm_source=mcp&utm_medium=ai_mcp`, and links from the unified endpoint (`/mcp/all`) also carry `utm_campaign=mcp_all`. `build_itinerary_link` returns a short link (`/s/<code>`) that redirects to that plan in the app with the same parameters.

Booking links are labelled by type:

- `official_url`, `official_booking_url`: the operator's own page (hotel, palace, tower). Not affiliate links.
- `affiliate_booking_urls`: booking partners such as Klook and Trip.com. The response's `notes` says that these are affiliate links.
- `booking_page` (from `get_booking_links`): a page on the app that lists booking partners for that stay or ticket, with `sellers` and `affiliate: true`. The response's `notes` say a commission may be earned at no extra cost to the traveller.

---

## What the tools cover

These are the parts that a generic itinerary answer usually leaves out.

### 1. Step-by-step transit directions

- **What the MCP returns, and what the app adds.** In the detail response each stop carries `travel_from_previous: { "mode": "transit", "minutes": 14 }` — an estimated mode and minutes by distance and mode. Line numbers, transfer steps and last-train times are not in the MCP response; those live in the linked web app, where each leg opens directions in a maps app.
- **Airport to city, in steps.** For Incheon Terminal 1 and 2, Gimpo, Jeju and the other airports, the planner gives the ride in order: which line or bus number to take (AREX airport rail, subway lines, limousine bus numbers such as 6015), where to get off and transfer, then subway or walk to the stop; the route view opens with the transfer station and exit filled in. It also shows fares and minutes for each option: AREX, limousine bus, taxi or pick-up.
- **Every leg between stops** is measured on foot, by subway, bus, taxi or car. The planner shows the minutes and fare of each option and picks the one that suits the distance and the group size (1–9 people).
- **Transit passes and break-even.** SeoulShelf: Climate Card or T-money, the ways from Incheon Airport to Seoul and their fares (AREX express and regular, limousine, taxi, late-night options), late-night taxi or night bus, and Seoul to Busan, Gyeongju or Jeju by train, express bus or flight. TripShelf: 19 countries, 45 transit passes with a break-even calculation.
- **The day's total** is shown as "today's travel: N minutes · KRW X".

### 2. Clear travel-time comparison, with the rest of the plan following it

- Walking, transit, taxi and car time and fare are compared for every leg, and recalculated when the group size changes.
- Change a stop's start time or stay length and **the following stops move with it**. If a stop would pass its closing time, the card warns on the spot.
- A slot that cannot be used says why: closed day, opening hours, or not enough time before the airport departure deadline.
- If a change overlaps another stop, the planner asks: push the later stops, or fit the day into the free time.
- In the MCP detail response, each stop carries `travel_from_previous: { "mode": "transit", "minutes": 16 }`.

### 3. Free-time auto-fill

- **"빈 칸 추천으로 채우기" (Fill empty slots with recommendations)** fills empty morning, lunch, afternoon and evening slots with the best valid place: opening hours and closed days are checked, meal slots prefer restaurants and markets, and a place close to the previous stop by transit time comes first.
- **Leftover free time** is filled too. A free window of **75 minutes or more** (after subtracting travel time) between two stops, or at the end of the day, gets an extra stop near the stops on either side that is open at that time. Up to 2 extra places per day. The day ends by 21:00 and, on the last day, by the time the plan leaves for the airport.
- The MCP detail response carries the start and end of every stop and the travel minutes, so the assistant can see the free window and send the user to the `open_in_app` link where the fill button sits.

### 4. Official booking links, not payments

- **The sites take no payment.** Booking buttons open the operator's or a booking partner's page.
- Partners include Klook, Trip.com, Creatrip, GetYourGuide, DiscoverCars, Bounce and CatchTable; some links are affiliate links and are marked as such.
- A stay comes with its official site, official booking page and affiliate booking URLs where they exist.
- The app keeps a **reservation checklist** for the whole trip ("미리 결제·예약할 것"): tickets, stays, tours and transport that need booking before the day, with what is free, what needs no booking, and what can be bought at the gate.

### 5. Departure airport to arrival airport in one view

The Entry & Duty-Free Guide takes the country and airport you leave from and the country and airport you arrive at (terminals included).

- Duty-free allowance in the destination and what you may bring home; alcohol, tobacco and perfume limits; restricted and banned items; the arrival or customs form and how to submit it; what happens over the limit; VAT refund minimum purchase and steps.
- **Per-airport order and places**: duty-free shops, arrival pick-up counters, customs and refund desks, in the order you meet them at your airport and terminal. All airports with scheduled international flights in 17 countries and regions are listed (514 airports; 52 have a verified airport-specific order, 418 have verified locations). Places that could not be verified are labelled "not verified" rather than guessed.
- The travel planners hand the chosen airports over to the guide, so the airport card in an itinerary opens the same airports in the customs guide.
- **Flight delay, cancellation, denied boarding and baggage** are on the second tab of the same site (`/flight/`): EU261, UK261, Korean rules, US DOT, Canadian APPR and the Montreal Convention, with the amount, claim steps, documents and deadline. This tab is a web calculator; it is not an MCP tool yet.

### 6. A checklist from departure to return, and form examples field by field

- **Five steps**: leaving home, arrival in the destination, travel and shopping, leaving the destination, arrival home.
- Each step has a **to-do checklist** you can tick (kept only in your browser), cautions for that step, the order of procedures at your chosen airport and terminal, the form for that step, and the limits and prohibitions.
- **Arrival and customs form examples** ("입국·세관 신고서, 칸별로 이렇게 씁니다"): a filled example drawn in HTML in 9 languages. Tap a field to see what it means. It covers the 8 fields common to all forms, 4 yes/no questions and the form type for each country. The sample traveller is fictional (passport number M12345678); no government logos or stamps are drawn.
- Also in the app: a shopping list calculator for the return (estimated duty), a Korea direct-purchase duty calculator, a tax refund calculator, and a local check card (carry-on and checked-baggage rules, prohibited items, voltage and plug, tipping, tap water, payment).
- The MCP response gives `entry_form`, `entry_form_tip`, `entry_form_url` and `official_sources` for each country, and the `open_in_app` link to the form examples and calculator.

### 7. K-pop · K-beauty · K-food themes

- **K-pop** — live as a course theme: `theme: "kpop"`. Example course: `seoul-kpop` ("Seoul K-pop, Seongsu and Hongdae in two days").
- **K-food** — live as `theme: "food"`. Example courses: `seoul-food-night` (food and night views) and `seoul-market` (markets and street food).
- **K-beauty** — **[In progress]**. Theme tag and courses are being prepared; not searchable yet.

### 8. 9 languages, no sign-up, free, and a daily changelog

- The apps and the MCP tools work in **9 languages**; `lang` chooses the language of names, rules and links.
- **No account and no app install** are needed to view a plan. A plan saved in the app stays in the browser.
- The apps and MCP servers are **free**.
- **Daily update log**: [CHANGELOG.md](CHANGELOG.md) in this repository lists only what a traveller can notice — new regions, cities and courses; changed duty-free rules, fares and exchange rates; replaced broken links; fixed errors — up to 4 lines per day. A `/changelog` page on the three sites is in progress.
- **Instant connect.** No account, no install, no API key and no payment: the `/connect/` pages have a copy button for each client and a "try it now" example prompt.

### 9. What the free app adds when the plan opens (not MCP tools)

The servers return the plan; the free app it opens in adds these:

- **Map, taxi and calendar links.** Every leg opens in Naver Map, KakaoMap or Google Maps, and taxi buttons open Kakao T or Uber. A plan can be shared by link, printed or saved as PDF, saved as an `.ics` calendar file or added to Google Calendar.
- **What you already paid.** Amounts already paid can be typed into the cost. SeoulShelf has a live currency converter (won against six currencies, mid-market rate before card or exchange fees).
- **Foods to avoid.** Both planners let the traveller list foods to avoid — 22 ingredients (pork, beef, chicken, seafood, shellfish, nuts, sesame, alcohol, buckwheat, dairy, spicy food and more) plus vegan, vegetarian, halal and kosher presets, typed in plain sentences in any of the 9 languages. Restaurants and food streets known for that ingredient are left out, and the app says plainly what it cannot check: broths, sauces, shared kitchens and certification. The MCP tools do not filter by diet; their descriptions say so, and the assistant should send the traveller to this setting in the app.
- **Entry notes, embassies and safety.** TripShelf has per-country entry notes (for example Vietnam: 45 days visa-free, e-visa for 90 days, online pre-arrival declaration), Korean embassies and consulates with emergency numbers, and the Ministry of Foreign Affairs travel advisory and safety notices. SeoulShelf lists embassies in Korea and the numbers 112, 119, 1330 (Korea Travel Hotline) and 1345 (visas and stay).
- **Public holidays.** SeoulShelf knows public holidays: when a regular closing day falls on a public holiday the palace opens and the first following weekday becomes its closing day.
- **Guide pages.** SeoulShelf and TripShelf publish one guide page per course and per country in 9 languages (`/guide/en/`, `/guide/ko/`, …). TripShelf also covers intercity trains, buses and domestic flights between cities.

---

## Worked examples

All responses below are real output from the live servers on 2026-12-29 (KST); the section near the top has the 2027-01-01 (KST) output. Links and URLs are shortened to `...` where noted.

### Example 1. Seoul, 2 nights 3 days, K-pop theme

**Prompt to the assistant:** "Plan a 3-day K-pop trip in Seoul for two people, and tell me what it costs."

**Call 1** (excerpt) — `seoulshelf_search_courses` with `{"place": "Seoul", "theme": "kpop", "days": 3, "lang": "en", "limit": 3}`:

```json
{
  "matches": 1,
  "courses": [
    {
      "course_id": "seoul-kpop",
      "title": "Seoul K-pop, Seongsu and Hongdae in two days",
      "summary": "Seongsu cafes, Hongdae at night, Myeongdong shopping in between",
      "cities": ["Seoul"],
      "days": 2,
      "nights": 1,
      "themes": ["kpop", "shopping"],
      "estimated_cost": {
        "total_krw": 504900,
        "per_person_krw": 252450,
        "total_usd_approx": 377,
        "travellers": 2
      },
      "open_in_app": "https://seoulshelf-tools.pages.dev/?pl=...&lang=en&utm_source=mcp&utm_medium=ai_mcp#board"
    }
  ],
  "notes": ["No 3-day course matches, so the closest lengths are shown."],
  "source": "Seoul Shelf (https://seoulshelf-tools.pages.dev)",
  "data_version": "2026-12-29",
  "exchange_rate_date": "2026-12-29"
}
```

**Call 2** (excerpt) — `seoulshelf_get_course_detail` with `{"course_id": "seoul-kpop", "lang": "en"}`:

```json
{
  "course_id": "seoul-kpop",
  "title": "Seoul K-pop, Seongsu and Hongdae in two days",
  "days": 2,
  "nights": 1,
  "estimated_cost": { "total_krw": 504900, "per_person_krw": 252450, "travellers": 2 },
  "cost_breakdown_krw": {
    "transport": 33900,
    "food": 160000,
    "accommodation": 247000,
    "admissions_and_tours": 64000
  },
  "itinerary": [
    {
      "day": 1,
      "city": "Seoul",
      "stops": [
        { "start": "10:00", "end": "11:30", "name": "Bukchon Hanok Village", "type": "sight", "opening_hours": "10:00-17:00" },
        { "start": "11:50", "end": "12:35", "name": "Myeongdong Kyoja", "type": "meal", "opening_hours": "10:30-21:00", "travel_from_previous": { "mode": "transit", "minutes": 16 } },
        { "start": "13:30", "end": "14:30", "name": "Seongsu cafe street", "type": "sight", "opening_hours": "10:00-23:00", "travel_from_previous": { "mode": "transit", "minutes": 34 } },
        { "start": "17:30", "end": "20:00", "name": "Hongdae", "type": "sight", "opening_hours": "11:00-02:00", "travel_from_previous": { "mode": "taxi", "minutes": 32 } }
      ],
      "transport_krw": 24600,
      "stay": {
        "name": "RYSE, Autograph Collection by Marriott",
        "estimated_krw_per_night": 247000,
        "official_url": "https://rysehotel.com/",
        "official_booking_url": "https://www.marriott.com/reservation/...",
        "affiliate_booking_urls": ["https://www.trip.com/hotels/detail/?hotelId=..."]
      }
    },
    {
      "day": 2,
      "city": "Seoul",
      "stops": [
        { "start": "09:00", "end": "11:00", "name": "Gyeongbokgung", "type": "sight", "opening_hours": "09:00-18:00" },
        { "start": "11:30", "end": "13:00", "name": "Gwangjang Market", "type": "meal", "opening_hours": "09:00-23:00", "travel_from_previous": { "mode": "transit", "minutes": 16 } },
        { "start": "13:30", "end": "15:30", "name": "N Seoul Tower", "type": "sight", "opening_hours": "10:30-22:30", "travel_from_previous": { "mode": "transit", "minutes": 17 }, "affiliate_booking_urls": ["https://www.klook.com/..."] },
        { "start": "17:30", "end": "19:30", "name": "Myeongdong", "type": "sight", "opening_hours": "10:00-22:00", "travel_from_previous": { "mode": "transit", "minutes": 14 } }
      ],
      "transport_krw": 9300
    }
  ],
  "data_version": "2026-12-29"
}
```

**What the assistant can answer:** The only K-pop course in Seoul is 1 night, 2 days (`seoul-kpop`); no 3-day K-pop course exists, so the nearest length is shown. Total for 2: KRW 504,900 (KRW 252,450 per person, about USD 377), including transport 33,900, food 160,000, a night at RYSE 247,000 and admissions 64,000. Day 1 is Bukchon, Myeongdong Kyoja, Seongsu cafe street and Hongdae; Day 2 is Gyeongbokgung, Gwangjang Market, N Seoul Tower and Myeongdong. Transit is 16, 34, 17 and 14 minutes on those legs; the last leg on Day 1 is a 32-minute taxi. The `open_in_app` link opens the same plan where a third day can be added.

### Example 2. Tokyo, 4 days, public transit only, with a budget

**Prompt to the assistant:** "Tokyo for 4 days, no rental car. What does it cost?"

**Call 1** (excerpt) — `tripshelf_search_courses` with `{"place": "Tokyo", "days": 4, "theme": "budget", "no_rental_car": true, "lang": "en", "limit": 3}`:

```json
{
  "matches": 2,
  "courses": [
    {
      "course_id": "jp.tokyo-first4",
      "title": "First-time Tokyo 4-Day Trip",
      "days": 4, "nights": 3,
      "themes": ["first_time"],
      "estimated_cost": { "total_krw": 746908, "per_person_krw": 373454, "total_usd_approx": 558, "travellers": 2 },
      "open_in_app": "https://tripshelf.pages.dev/?country=jp&preset=tokyo-first4&start=2027-05-12&lang=en&utm_source=mcp&utm_medium=ai_mcp#board"
    },
    {
      "course_id": "jp.tokyo-nature4",
      "title": "Suburban nature and healing 4 days",
      "days": 4, "nights": 3,
      "themes": ["nature"],
      "estimated_cost": { "total_krw": 1098198, "per_person_krw": 549099, "total_usd_approx": 820, "travellers": 2 },
      "open_in_app": "https://tripshelf.pages.dev/?country=jp&preset=tokyo-nature4&start=2027-05-12&lang=en&utm_source=mcp&utm_medium=ai_mcp#board"
    }
  ],
  "notes": ["No budget course here, so other themes are shown."],
  "data_version": "2026-12-29"
}
```

**Call 2** — `tripshelf_get_course_detail` with `{"course_id": "jp.tokyo-first4", "lang": "en"}` (excerpt):

```json
{
  "course_id": "jp.tokyo-first4",
  "cost_breakdown_krw": {
    "transport": 37384,
    "food": 168736,
    "accommodation": 435000,
    "admissions_and_tours": 105788
  },
  "itinerary": [
    {
      "day": 1, "city": "Tokyo",
      "stops": [
        { "start": "09:00", "end": "10:30", "name": "Senso-ji Temple", "opening_hours": "06:00-17:00" },
        { "start": "11:30", "end": "12:45", "name": "Sushizanmai", "travel_from_previous": { "mode": "transit", "minutes": 45 } },
        { "start": "13:30", "end": "15:30", "name": "Ueno Park", "opening_hours": "05:00-23:00", "travel_from_previous": { "mode": "transit", "minutes": 33 } },
        { "start": "17:30", "end": "18:00", "name": "Shibuya Scramble Crossing", "opening_hours": "24h", "travel_from_previous": { "mode": "transit", "minutes": 45 } }
      ],
      "transport_krw": 14108,
      "stay": { "name": "APA Hotel Shinjuku Kabukicho Tower", "estimated_krw_per_night": 145000 }
    }
  ],
  "notes": ["Times are worked out for 2027-05-12 with 2 travellers. Another date or group size changes closing days, transport and cost, so change them in the app after opening the link."]
}
```

**What the assistant can answer:** There is no budget-tagged Tokyo course, so two other 4-day courses are shown. `jp.tokyo-first4` is KRW 746,908 for 2 (KRW 373,454 per person, about USD 558), excluding flights: transport 37,384, food 168,736, 3 nights 435,000, admissions 105,788. Every leg on Day 1 is transit (45, 33 and 45 minutes); no rental-car days. All 4 days use transit or walking; the full list is in the `open_in_app` link. For a pass, the app compares 45 passes in 19 countries.

### Example 3. Entering Korea from Japan: duty-free limits and declaration

**Prompt to the assistant:** "I'm flying from Japan to Korea. What are the duty-free limits and what form do I fill in?"

**Call** — `get_duty_free_rules` with `{"to": "KR", "from": "JP", "lang": "en"}` (excerpt):

```json
{
  "route": { "from": "Japan", "to": "Korea" },
  "item": "all",
  "arriving": {
    "country": "Korea",
    "applies_to": "visitors arriving",
    "goods_limit": "US$800 per person, total dutiable value",
    "alcohol": "Alcohol up to 2 L in total and US$400 or less (no bottle limit)",
    "tobacco": "One kind only: 200 cigarettes, 50 cigars, 200 heated-tobacco sticks, 20 ml e-liquid (under 1% nicotine), 110 g other e-cigarette, or 250 g other tobacco",
    "entry_form": "Foreign visitors: arrival card (online e-Arrival Card or paper), plus a customs declaration if you carry declarable goods",
    "entry_form_tip": "Foreign visitors file the e-Arrival Card from 3 days before arrival. From 14 Dec 2026 to 6 Jan 2027 (may change) the online system is under maintenance, so fill in a paper card on board or at the airport. K-ETA holders and registered residents skip it, and with nothing to declare the customs form is skipped too.",
    "entry_form_url": "https://www.e-arrivalcard.go.kr/portal/main/index.do",
    "official_sources": [
      "https://www.customs.go.kr/kcs/cm/cntnts/cntntsView.do?cntntsId=829&mi=2837",
      "https://www.law.go.kr/LSW/admRulInfoR.do?admRulSeq=2100000276768",
      "https://www.e-arrivalcard.go.kr/portal/main/index.do"
    ]
  },
  "returning_home": {
    "country": "Japan",
    "goods_limit": "JPY 200,000 of goods bought abroad",
    "alcohol": "3 bottles (about 760 ml each)",
    "entry_form": "Register immigration and customs in Visit Japan Web, or use the paper form on board",
    "if_over_the_limit": { "import_vat_or_gst_percent": 10 }
  },
  "tax_refund_when_shopping": {
    "country": "Korea",
    "available": true,
    "minimum_purchase": "KRW 15,000 per transaction",
    "tax_rate": "VAT 10%",
    "how": "Instant at the till (under KRW 1,000,000) · downtown desk · airport"
  },
  "open_in_app": "https://customs-duty-guide.pages.dev/?from=JP&to=KR&lang=en&utm_source=mcp&utm_medium=ai_mcp",
  "last_checked": "2026-12-22"
}
```

**What the assistant can answer:** US$800 per person total for Korea; alcohol up to 2 L and US$400; one kind of tobacco only. Foreign visitors file the arrival card (e-Arrival Card or paper) and a customs declaration only if carrying declarable goods; during the stated maintenance window, use the paper card. Coming home to Japan: JPY 200,000 of goods, 3 bottles of alcohol, Visit Japan Web or the paper form. Tax refund in Korea starts at KRW 15,000 per transaction, VAT 10%. The link opens the field-by-field form example and the tax calculator. Customs officers make the final decision; confirm on the official links.

### Example 4. Paris to Incheon, delayed 4 hours

**Prompt:** "My flight from Paris to Incheon was delayed by 4 hours. Can I claim compensation?"

Flight compensation is on the Entry & Duty-Free Guide's second tab, https://customs-duty-guide.pages.dev/flight/en/ — a web calculator, not an MCP tool yet. With the flight and the delay entered:

- **Rule that applies:** EU261, because the flight leaves an airport in the EU.
- **Distance:** ICN–CDG is 8,970 km (over 3,500 km).
- **Arrival delay at the final destination:** 4 hours or more gives EUR 600 per passenger; 3 hours to under 4 hours gives 50%, EUR 300.
- **Exceptions:** weather, airport and air-traffic-control causes exempt the airline from fixed compensation, but meals, drinks and, if needed, a hotel and transport are still due; from 5 hours of waiting you can choose a full refund and not fly.
- **How to claim:** in writing to the airline (website or email) with the flight number, delay length, replacement flight and receipts. The deadline follows national law (1–6 years); from 23 Oct 2027, EU 2026/2202 sets 9 months from the departure date.
- The page also compares UK261, Korean rules, US DOT, Canadian APPR and the Montreal Convention for baggage delay, damage and loss, and lists the documents and claim steps.

### Example 5. Filling a free afternoon (2 spare hours)

**Prompt:** "On day 1 of my Seoul plan, nothing is booked from 14:30 to 17:30. What can I add nearby?"

**How the gap is found** — `seoulshelf_get_course_detail` for `seoul-kpop` (excerpt):

```json
{
  "day": 1,
  "stops": [
    { "start": "13:30", "end": "14:30", "name": "Seongsu cafe street" },
    { "start": "17:30", "end": "20:00", "name": "Hongdae", "travel_from_previous": { "mode": "taxi", "minutes": 32 } }
  ]
}
```

Free window: 17:30 minus 14:30 minus 32 minutes of travel = **148 minutes**. That is 75 minutes or more, so the planner's **"빈 칸 추천으로 채우기" (Fill empty slots with recommendations)** can place an extra stop in between: a place that is open at that time, close to the stop before and the stop after, and suited to the time of day (shopping, cafe, sight). Up to 2 extra places per day; the day ends by 21:00, and on the last day by the airport departure time.

**What the assistant does:** It reads the gap from the detail response, says how long is free and where, and gives the `open_in_app` link. In the app, pressing "빈 칸 추천으로 채우기" fills the gap and empty slots in one go; the same button fills spare time on the last day only up to leaving for the airport.

---

## Coverage — as of 2027-01-01 (KST)

| App | Coverage | Courses / content | Extras |
|---|---|---|---|
| **SeoulShelf** | 24 regions of Korea: Seoul, Busan, Jeju, Gyeongju, Andong, Jeonju, Gangneung, Sokcho, Suwon, Incheon (with Ganghwa), Daejeon, Daegu, Yeosu, Tongyeong, Geoje, Mokpo, Chuncheon, Danyang, Gunsan, Damyang, Pohang, Yangyang, Pyeongchang, Ulleungdo | 270 ready-made courses (264 within one region, 6 joining several regions) | 8 calculators |
| **TripShelf** | 21 countries, 73 cities: Vietnam, Japan, China, Taiwan, Philippines, Laos, Thailand, Singapore, Hong Kong, France, Italy, Spain, Czechia, Germany, Switzerland, Austria, Portugal, United States, Canada, United Kingdom, Australia (plus a multi-country Europe guide) | 695 ready-made courses | 19 countries and 45 transit passes with break-even; 7 calculators |
| **Entry & Duty-Free Guide** | 17 countries and regions: Korea, Japan, China, Taiwan, Hong Kong, Thailand, Vietnam, Philippines, Singapore, Laos, United States, Canada, United Kingdom, Australia, European Union, France, Switzerland | Five-step guide, airports with scheduled international flights, form examples, duty and refund calculators | Flight compensation tab: EU261, UK261, Korea, US DOT, Canada APPR, Montreal Convention |

Under the hood, the open POI bundle covers 117 city datasets; the TripShelf city selector and the courses above use the 73 verified cities.

**SeoulShelf's 8 calculators:** Climate Card or T-money · Incheon Airport to Seoul and fares · daily budget · eSIM or pocket Wi-Fi · late-night taxi or night bus · shoe and clothing sizes, 220 V sockets · tax refund on shopping · Seoul to Busan, Gyeongju or Jeju (train, express bus, flight).

**TripShelf's 7 calculators:** duty-free allowance and customs duty · tip and split bill · transit pass break-even · eSIM, roaming or Wi-Fi · tax refund net amount · voltage, plug and size · currency exchange and card fees.

---

## Data and accuracy

- Places: Korea Tourism Organization open data; official pages of places, hotels and transport operators for hours, fees and fares; OpenStreetMap for the map.
- Embassies in Korea and emergency numbers: embassy pages and the Ministry of Foreign Affairs list.
- Duty-free, customs and refund rules: each country's customs authority and official forms; airport official guides; for flight compensation, the regulation texts and regulator guides.
- Safety: the Ministry of Foreign Affairs travel advisory and safety notices for TripShelf.
- **Estimates:** costs are estimates for 2 travellers sharing one room in KRW. Flights are not included (SeoulShelf: travel to the first city is not included). Opening hours and prices can change.
- Each response includes `data_version` (SeoulShelf, TripShelf), `exchange_rate_date`, or `last_checked` (Entry & Duty-Free Guide), plus `source` and official links.
- Customs officers and airlines make the final decision; the pages say so.

## Privacy and safety

- **Read-only, no sign-in, no API key.** The servers return information and links only; no tool books or pays. `build_itinerary_link` stores only the short share link it returns (course, dates, group size, language, places — no names or contacts), and anyone who has that link can open it.
- **No personal data is asked for or stored.** The servers do not see plans saved in the app or a user's chat history.
- **Anonymous call totals.** The four public MCP endpoints count how often they are called — call type (`initialize`, `tools/list`, `tools/call:<tool name>`) and language — to see which tools are used. No IP address, request arguments or results are stored (PR #294, merged 2027-01-01; at the 2027-01-01 10:20 KST check the deployment was still pending).
- Rate limit: 60 requests per minute per client location.
- Responses contain only the lookups asked for: no coordinates, addresses, place IDs or individual fee tables. Raw data files are not served.
- **Payments:** none. Booking links open the operator's or a booking partner's page; affiliate links are labelled.

## Roadmap

| Status | Item |
|---|---|
| **[Live]** | **Unified MCP endpoint** — one URL for Korea travel (24 regions, 270 courses), outbound travel (21 countries, 73 cities, 695 courses) and entry and duty-free (17 countries and regions): `https://tripshelf.pages.dev/mcp/all` (7 tools in one server, including `get_booking_links` and `build_itinerary_link`). The three individual servers above stay live. |
| [In progress] | **K-beauty theme** (theme tag and courses) in SeoulShelf (K-pop and K-food are live). |
| [In progress] | **Entry & Duty-Free Guide: individual country pages** for Italy, Spain, Czechia, Germany, Austria and Portugal (with each country's major international airports), matching the 21 countries of TripShelf. These six are currently covered by the general EU rules only. |
| [In progress] | **`/changelog` page** on the three sites, matching [CHANGELOG.md](CHANGELOG.md). |
| **[Live]** | Short redirect links (`/go/<code>`) for official and booking links, and short plan links (`/s/<code>`) from `build_itinerary_link`. |
| Not yet an MCP tool | Flight delay, cancellation and baggage compensation (live on the web at `/flight/`). |

## This repository

This repository contains the [MIT-licensed client SDK](sdk/), documentation and small client examples: `README.md`, `README_KO.md`, `CHANGELOG.md`, `huggingface-card.md` and [`examples/`](examples/) (Claude Desktop / Cursor config, Python and Node clients). It has no app source code, no place or price data, and no personal data.

## Links

- SeoulShelf — https://seoulshelf-tools.pages.dev/ · MCP `https://seoulshelf-tools.pages.dev/mcp` · Setup https://seoulshelf-tools.pages.dev/connect/
- TripShelf — https://tripshelf.pages.dev/ · MCP `https://tripshelf.pages.dev/mcp` · Setup https://tripshelf.pages.dev/connect/
- Entry & Duty-Free Guide — https://customs-duty-guide.pages.dev/ · Flight compensation https://customs-duty-guide.pages.dev/flight/ · MCP `https://customs-duty-guide.pages.dev/mcp` · Setup https://customs-duty-guide.pages.dev/connect/
- Korean README — [README_KO.md](README_KO.md)
- Changelog — [CHANGELOG.md](CHANGELOG.md)
- Hugging Face card — [huggingface-card.md](huggingface-card.md)
