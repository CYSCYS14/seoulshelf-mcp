# Changelog

Traveller-visible changes to SeoulShelf, TripShelf, Entry & Duty-Free Guide and their MCP servers.

Only things a traveller can notice are listed: new regions, cities and courses; changed duty-free rules, fares and exchange rates; replaced broken booking links; fixed errors. Internal code, infrastructure, security and operations notes are not listed.
Up to four lines per day, date in KST (Asia/Seoul). The same entries are planned to appear at `/changelog` on the three sites (in progress).

## 2027-01-01 (KST)

- TripShelf: AI answers in Japanese no longer end with the same follow-up question twice, nightly rates in Japanese and Portuguese answers use the right unit, Korean answers give rates in won (for example 1박 340,000원), and data rows inside answers read as sentences instead of raw column separators (#285, #291).
- SeoulShelf and TripShelf: booking links in AI answers now open the stay, ticket or tour named on that line — including the Bangkok, Chiang Mai and Phuket stays whose booking buttons opened a different hotel — and links cut at the character limit no longer appear as text (#292, #293).
- TripShelf: the Queenstown list now reads 82 places, matching the city data (#289).
- The four public MCP endpoints now keep anonymous call totals — call type, tool name and language only; no IP address, arguments or results. PR #294 merged on 2027-01-01; at the 10:20 KST check the deployment was still pending.

## 2026-12-31 (KST)

- The `/connect/` setup pages of SeoulShelf, TripShelf and Entry & Duty-Free Guide now open in Simplified or Traditional Chinese with `?lang=cn` and `?lang=tw`. `llms.txt` on all six apps now shows its update date with the Korea time zone (`Updated: 2026-12-31 (KST)`), and SeoulShelf's share preview now reads 24 regions and 270 itineraries (was 264).
- TripShelf: Korean text left on the English first screen is translated, the check date on the first screen reads 2026.12.31 (KST), and the Osaka 1-day ticket example now shows the Enjoy Eco Card price (¥820 on weekdays, ¥620 on weekends and holidays). AI answers in other languages no longer mix in Korean; the Paris park name and the "1 night" button under an AI answer are translated (#278, #283, #284).
- TripShelf and the other apps' daily check: 125 links that were broken or led to gambling pages were fixed or removed, two Paris restaurants no longer appear on days they are closed, and an alert that lingered after a language change is fixed. Entry & Duty-Free Guide: the Hong Kong pages now say who has to pre-register, and broken booking links in TripShelf AI answers are fixed (#272, #273, #282).
- WhereIsMyHome: a judgement that showed only "확인 필요" even when every condition was filled now shows as apply-able. SeoulShelf: the cost comparison now names the trip dates behind the total and the N Seoul Tower closure period (#267, #281).

## 2026-12-30 (KST)

- A sixth MCP tool is live on the unified endpoint (`https://tripshelf.pages.dev/mcp/all`): `get_booking_links` lists the stays, tours and tickets of any SeoulShelf or TripShelf course by day, with `official_url` or `official_booking_url` and, where available, a `booking_page` listing sellers (rows with an affiliate page carry `affiliate: true`; no extra cost to the traveller). Stays, tours and tickets only — no rental cars, no live prices or availability.
- All six apps' `llms.txt` now carry an `Updated: 2026-12-30` date line, and the SEO and GEO site audit passes all 94 checks. The SeoulShelf and TripShelf `/connect/` pages now serve English page titles and descriptions by default (`?lang=ko` shows the Korean page).
- README (English and Korean) and the Hugging Face card now open with a plain-AI vs MCP comparison table and live tool output from 2026-12-30; the GitHub repository's About description, website link and 9 topics are filled in.
- A seventh MCP tool is live on the same endpoint (`https://tripshelf.pages.dev/mcp/all`): `build_itinerary_link` turns a course, a start date, the number of travellers, a language and any changed days (up to 4 places a day) into a short share link (`/s/<code>`) that opens that exact plan in the app. Links from the unified endpoint now carry `utm_campaign=mcp_all`. Coverage checked the same day: 270 Korean courses, and 73 cities in 21 countries.

## 2026-12-29 (KST)

- SeoulShelf, TripShelf and Entry & Duty-Free Guide opened public, read-only MCP servers (`/mcp`) and OpenAPI descriptions (`/openapi.json`), with setup pages at `/connect/` in 9 languages and an "AI에 연결하기 / Connect to your AI" menu item on the three sites. Links returned by the MCP carry `utm_source=mcp&utm_medium=ai_mcp`.
- TripShelf: a plan link received from an AI now opens the same plan with the same dates, times and total. 55 official website links that were dead or led to domain or gambling pages were fixed: 32 now open the new official page, and 23 whose new address could not be found were removed (the places stay listed).
- Added `/.well-known/mcp/server-card.json` and `/.well-known/ai-catalog.json` to the three sites so MCP directories can list the servers.

---

## How entries are written

- Heading: `## YYYY-MM-DD (KST)`.
- Up to four bullets per day.
- Each bullet says what changed, which app (SeoulShelf, TripShelf, Entry & Duty-Free Guide), and where a traveller sees it.
- Allowed: new or removed regions, cities and courses; changed duty-free allowances, customs rules, fares, opening hours and exchange rates; replaced broken or wrong booking links; fixed errors in times, costs, translations or forms; new tools or pages.
- Not allowed: personal data, names, email addresses, tokens, API keys, internal URLs, infrastructure notes, deployment details.
