# Shelf Travel SDK 0.5.0

[한국어 가이드](README.ko.md) · Dependency-free ES modules, Node 20+ or a modern browser. Browse day plans, stops, travel times and cost estimates in your own UI. No planner handoff is required. Not published to npm.

[Try the live playground](https://cyscys14.github.io/seoulshelf-mcp/) in English, Japanese or Spanish. Choose Tokyo, Busan or Bangkok to see an itinerary and the JavaScript call side by side. No installation or API key required.

## Try the demo (Node.js 20+)

```sh
git clone --depth 1 https://github.com/CYSCYS14/seoulshelf-mcp.git
cd seoulshelf-mcp/sdk
npm test
npm start
```

Open the local URL printed in the terminal. No dependency installation is needed. You can also download this repository and open [demo.html](demo.html) in a browser. The demo queries the hosted service; the tests run offline. The package is marked private to prevent accidental npm publication.

## Shelf guide actions

Use bookingGuides(originalDetail) before serializing. Match day (1-based), stopIndex (0-based; null for a stay) and name. Show label plus disclosure, keep href and rel intact and open only on user action. The demo shows only valid first-party guide URLs with no automatic merchant redirects. No guide means no booking button. Developer-controlled UIs can omit these actions. The MIT license covers client code, not affiliate rights. Check the terms for your channel before enabling booking guides. No commission is guaranteed.

## Quick start

Run this from a .mjs file inside the sdk folder. For Korea use searchKorea and koreaDetail. Use course IDs returned by search. See index.d.mts for filters and supported languages.

```js
import { createShelf, courseLink, bookingGuides } from './index.mjs';
const api = createShelf();
const { courses } = await api.searchWorld({place:'Tokyo',limit:4,lang:'ko'});
if (courses.length) {
  const data = await api.worldDetail({course_id:courses[0].course_id,lang:'ko'});
  console.log(data.title, data.estimated_cost, data.cost_breakdown_krw);
  if (!data.summary_only) {
    for (const d of data.itinerary) console.log(d.day, d.stops.map(s=>s.name));
  }
  const guides = bookingGuides(data);
  for (const guide of guides) console.log(guide.day, guide.name, guide.label, guide.href, guide.disclosure);
  const optionalAction = courseLink(data);
  if (optionalAction) console.log(optionalAction.app, optionalAction.href);
}
```

Search returns matches and up to eight courses. Use estimated_cost.travellers with total_krw and per_person_krw. Figures are estimates for the sample party and dates, not live inventory or prices. Travel to the first Korean city or flights to the overseas destination are excluded. Show unpriced when present. Never add nightly prices or daily transport again. Missing fields are not zero. Handle summary_only when a detailed itinerary is not available. Render strings as text.

## Optional handoff

courseLink(originalCourseOrDetail) returns {app,href,rel} or null. Extract before cloning or serializing. Do not auto-navigate. examples/chatbot.mjs returns data plus available guides as separate UI actions (guides:false disables them); opt into {planner:true} to get a separate action when available. Keep it out of model context. Never send personal information or chat logs.

## Demos

- Recommended: npm start runs a loopback server. The sample accepts only the four course methods via POST /course, e.g. {"method":"worldDetail","args":{"course_id":"jp.tokyo-first4","lang":"en"}}. Only an explicit planner:true on a detail request adds a valid route. Set guides:true on details for available guide actions. The UI enables both. Add access controls and rate limits before deployment.
- demo.html is a standalone online preview rebuilt by npm run demo. Direct browser use receives the upstream payload, which may contain affiliate fields, **before** SDK filtering. Use the server example to keep that payload off the browser. The SDK does not modify the hosted API or control other clients.

## Migration and operations

Removed bookings, bookingLinks, bookingActions and renderBookings. Replace course open_in_app with courseLink(detail). Search and detail omit raw notes, seller fields and external URLs. listTools returns supported names and input schemas only. Explicit dutyFree and itinerary calls retain their existing contracts. Neither is used by the demo; itinerary may store a share link, so call it only on request.

Requests POST to https://tripshelf.pages.dev/mcp/all without persistent caching, cookies or automatic retries. Query again after deployment to see updated data_version. No push updates. Use {signal} as the second argument for cancellation. Handle ShelfError.code, status and retryAfter on 429. npm test is offline; npm run smoke checks the live service read-only.

MIT covers client code only. No rights to server code, data, brands, affiliate agreements, unlimited access or resale are granted.
