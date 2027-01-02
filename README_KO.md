# SeoulShelf MCP (한국어)

**AI 비서가 SeoulShelf 플래너와 같은 자료로 일정을 짜도록 돕는 무료 읽기 전용 MCP 서버입니다. 하루 단위 시간표, 구간별 이동 수단과 예상 이동 시간, 비용 내역, 공식·예약 링크, 그리고 출국과 귀국 때의 면세·세관 규정까지 돌려줍니다.**

**[Shelf Travel SDK 0.5.0](sdk/README.ko.md)** · 자바스크립트로 여행 일정과 예상 비용을 내 앱이나 챗봇에 표시할 수 있습니다. [설치 없이 체험하기(영어·일본어·스페인어)](https://cyscys14.github.io/seoulshelf-mcp/) · [한국어 데모 소스](sdk/demo.html) · [챗봇 예제](sdk/examples/chatbot.mjs) · [English](sdk/)

SeoulShelf MCP는 무료 웹앱 세 곳의 공개 Model Context Protocol 계층입니다.

| 앱 | 다루는 여행 | 주소 |
|---|---|---|
| **SeoulShelf** | 한국 안 여행 | https://seoulshelf-tools.pages.dev/ |
| **TripShelf** | 해외 여행 | https://tripshelf.pages.dev/ |
| **입국·면세 가이드** | 면세 한도, 세관 신고, 택스리펀, 항공 지연 보상 | https://customs-duty-guide.pages.dev/ |

- 무료. 가입 없음, API 키 없음, 결제 없음.
- 읽기 전용. 한 입구(`/mcp/all`)에 도구 7개, 개별 서버 3곳도 그대로 라이브입니다. 일정·계정·예약을 바꾸는 도구는 없고, `build_itinerary_link`는 짠 일정을 짧은 공유 링크로 묶어 주기만 합니다.
- 9개 언어: 한국어, English, 日本語, 简体中文, 繁體中文, Español, العربية(오른쪽에서 왼쪽), Français, Português (Brasil).
- Streamable HTTP. 지원 MCP 프로토콜 버전: `2026-07-28`, `2025-06-18`.
- 모든 비용은 2명이 1실을 함께 쓰는 기준의 원화 어림값이며, 항공권은 빠져 있습니다.
- 영업시간·요금·규정은 바뀝니다. 모든 응답에 `data_version`·`last_checked`·`exchange_rate_date`와 출처가 함께 들어 있습니다.

---

## 일반 AI 대신 이 MCP를 붙이면

| | 도구 없는 일반 AI | SeoulShelf MCP (`/mcp/all`) |
|---|---|---|
| **이동과 영업시간** | 그럴듯한 동선을 지어내고 시간은 대충 넘기며, 쉬는 날인 궁궐에 보내기도 합니다. | 장소마다 `start`·`end` 시각, 아는 곳의 `opening_hours`, 앞 장소에서 오는 `travel_from_previous { mode, minutes }`(도보·대중교통·택시·차)가 돌아옵니다. 구간 시간은 거리와 수단으로 어림한 값이고, 노선 번호·환승·막차는 도구 응답에 없습니다. `open_in_app` 링크로 열리는 무료 웹앱에서 구간마다 지도 길찾기(네이버지도·카카오맵·구글 지도)와 택시 버튼을 씁니다. |
| **비용 계산** | 대략의 총액을 짐작하거나 아예 주지 않습니다. | 교통·식비·숙박·입장·체험으로 나눠 돌려줍니다. 라이브 예시, 서울 3일: 2명 기준 `total_krw` 651,900 / `per_person_krw` 325,950 = 27,900 + 268,000 + 284,000 + 72,000원, `exchange_rate_date` 2027-01-01. 항공권(한국 일정은 첫 도시까지 가는 교통비)은 빠진 어림값입니다. |
| **면세·입국 규정** | 학습 시점에 머문 두루뭉술한 일반론. | `get_duty_free_rules`가 17개국·지역의 면세 한도, 술·담배 한도, 반입 제한 품목, 입국·세관 신고서, 한도 초과 규정, 택스리펀 규정을 `official_sources`·`last_checked`(2026-12-22)와 함께 돌려줍니다. 라이브 일본 출발·한국 도착 응답: 1인 US$800, 술 2L / US$400, 전자담배 액상 20ml, 드론 250g 초과 시 등록 — 그리고 2026-12-14~2027-01-06(변동 가능)에는 한국 전자입국신고(e-Arrival Card) 온라인 시스템이 점검 중이라 종이 입국신고서를 쓴다는 안내까지. 공항 인도장·환급 창구, 신고서 칸별 작성 예시, 항공 지연 보상 계산기는 링크로 열리는 customs-duty-guide.pages.dev 웹앱에 있습니다. |
| **예약 링크** | 다시 검색하라고 합니다. | `get_booking_links`가 한 코스의 숙소·투어·티켓을 날짜별로, `official_url`·`official_booking_url`과 함께, 있는 경우 판매처를 모은 `booking_page`(트립닷컴·클룩 등)로 돌려줍니다. 제휴 페이지가 있는 행에는 `affiliate: true`가 붙고, `notes`에 여행자에게 추가 비용 없이 수수료를 받을 수 있다고 적습니다. 렌터카는 없고, 실시간 가격·예약 가능 여부나 최저가 보장은 없습니다. |
| **변경과 공유** | 바꾼 내용을 말로 다시 풀어 주고, 바뀐 일정을 여는 링크는 주지 않습니다. | `build_itinerary_link`는 코스와 바뀐 날만(하루 최대 4곳) 받아 시작일·인원·언어와 함께 그 일정을 정확히 여는 짧은 링크(`/s/<코드>`)를 돌려줍니다. |
| **최신성과 접근** | 학습 시점에 머문 기억, 도구를 쓰려면 유료 API 키가 필요한 경우가 많습니다. | 무료·읽기 전용·로그인 없음·API 키 없음: Streamable HTTP 주소 하나(`https://tripshelf.pages.dev/mcp/all`)에 도구 7개, Claude 무료 요금제의 커스텀 커넥터 한 자리에 들어갑니다. 응답마다 `data_version`·`exchange_rate_date` 또는 `last_checked`가 붙고, `llms.txt`에는 `Updated: 2027-01-01 (KST)`, 2027-01-01 (KST) 사이트 점검은 6개 앱 SEO·GEO 113개 항목 중 112개를 통과했습니다(경고 1건: 트립쉘프 홈 확인 날짜가 아직 2026-12-08). |

아래 값은 모두 2027-01-01 (KST)에 `POST https://tripshelf.pages.dev/mcp/all`을 라이브로 호출한 출력입니다. 비용은 2명이 1실을 쓰는 기준의 원화 어림값입니다.

---

## 라이브 도구 출력 — 2027-01-01 (KST)

### 1. `seoulshelf_search_courses` — `{"place": "seoul", "days": 3, "lang": "en", "limit": 5}`

`matches: 4`. 첫 결과:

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

같은 응답의 나머지 세 결과:

| `course_id` | 제목 | `total_krw` | `per_person_krw` |
|---|---|---|---|
| `seoul-family` | Seoul with a baby: three winter days | 1,406,800 | 703,400 |
| `mix-seoul-busan` | Seoul + Busan | 629,300 | 314,650 |
| `mix-seoul-gangneung` | Seoul + Gangneung | 643,820 | 321,910 |

`seoulshelf_get_course_detail`(`{"course_id": "seoul-classic", "lang": "en"}`)을 부르면 `example_start_date: "2027-05-12"`와 함께 다음이 옵니다:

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

그리고 3일 12개 장소가 시각·`opening_hours`·`travel_from_previous`와 함께 나옵니다:

| 일차 | 시작–종료 | 장소 | 영업시간 | 앞 장소에서 |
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

하루 교통비 `transport_krw`는 각각 9,300원. 숙소는 NINE TREE BY PARNAS SEOUL MYEONGDONG 2, `estimated_krw_per_night: 142000`.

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

응답 필드: `data_version: "2027-01-01"`, `exchange_rate_date: "2027-01-01"`.

### 3. `get_duty_free_rules` — `{"from": "jp", "to": "kr", "lang": "en"}`

발췌:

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

같은 도구로 `seoul-classic`을 부르면 두 종류의 행이 나란히 나옵니다:

| 이름 | 종류 | 일차 | 링크 필드 |
|---|---|---|---|
| NINE TREE BY PARNAS SEOUL MYEONGDONG 2 | stay | 1, 2 | `booking_page` `https://seoulshelf-tools.pages.dev/go/hsbmuduq?lang=en`, sellers Trip.com, Klook, `affiliate: true`, `estimated_krw_per_night: 142000` |
| Changdeokgung | sight | 2 | `official_booking_url` `https://royal.khs.go.kr/ROYAL/contents/R601000000.do?schGroupCode=cdg` |
| N Seoul Tower | sight | 2 | `booking_page` `https://seoulshelf-tools.pages.dev/go/yykxt3pi?lang=en`, seller Klook, `affiliate: true` |
| Jongmyo Shrine | sight | 3 | `official_booking_url` `https://royal.khs.go.kr/ROYAL/contents/R601000000.do?schGroupCode=jms` |

`notes` 문장: "booking_page opens a Seoul Shelf page with affiliate booking buttons: Seoul Shelf may earn a commission, at no extra cost to the traveller. official_booking_url and official_url are not affiliate links."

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

1일차만 바꾸고(경복궁·토속촌·북촌한옥마을·광장시장) 일정을 2일로 줄이고 인원을 3명으로 바꾼 호출입니다. 손대지 않은 2일차는 코스 그대로이고, 일정은 2027-06-10~2027-06-11입니다. 응답에는 그 인원·날짜 기준 어림 비용도 함께 옵니다: `estimated_cost` 1인 221,100원 / 3명 합계 663,300원(`total_usd_approx` 499, `cost_breakdown_krw` 교통 34,300 + 식비 240,000 + 숙박 284,000 + 입장·체험 105,000원). 돌려받은 `open_in_app`은 짧은 링크 `https://seoulshelf-tools.pages.dev/s/FRCGQN`이고, 302로 앱의 같은 일정(`...2027-06-10.2...p3&lang=en&utm_source=mcp&utm_medium=ai_mcp&utm_campaign=mcp_all#board`)을 엽니다.

`course_id`와 `party_size`만 넣고 부르면 코스 전체를 그대로 두고 코스의 예시 날짜(`2027-05-12`)를 쓰며 `https://seoulshelf-tools.pages.dev/s/WUEPSN`을 돌려줍니다. 실제 날짜를 물어 다시 부르라고 `notes`에 적혀 있습니다.


---

## 서버 구성

| # | 서버 | 상태 | 주소 | 도구 |
|---|---|---|---|---|
| 1 | **SeoulShelf** (한국 여행) | 라이브 | `https://seoulshelf-tools.pages.dev/mcp` | `seoulshelf_search_courses`, `seoulshelf_get_course_detail` |
| 2 | **TripShelf** (해외 여행) | 라이브 | `https://tripshelf.pages.dev/mcp` | `tripshelf_search_courses`, `tripshelf_get_course_detail` |
| 3 | **입국·면세 가이드** | 라이브 | `https://customs-duty-guide.pages.dev/mcp` | `get_duty_free_rules` |
| 4 | **SeoulShelf MCP — 통합 입구** | **[라이브]** | `https://tripshelf.pages.dev/mcp/all` | 한 서버에 7개 도구(`build_itinerary_link` 포함) |

라이브 서버마다 함께 제공하는 문서:

| 사이트 | OpenAPI 3.1.0 | 연결 안내 | llms.txt | 서버 카드 |
|---|---|---|---|---|
| SeoulShelf | https://seoulshelf-tools.pages.dev/openapi.json | https://seoulshelf-tools.pages.dev/connect/ | https://seoulshelf-tools.pages.dev/llms.txt | https://seoulshelf-tools.pages.dev/.well-known/mcp/server-card.json |
| TripShelf | https://tripshelf.pages.dev/openapi.json | https://tripshelf.pages.dev/connect/ | https://tripshelf.pages.dev/llms.txt | https://tripshelf.pages.dev/.well-known/mcp/server-card.json |
| 입국·면세 가이드 | https://customs-duty-guide.pages.dev/openapi.json | https://customs-duty-guide.pages.dev/connect/ | https://customs-duty-guide.pages.dev/llms.txt | https://customs-duty-guide.pages.dev/.well-known/mcp/server-card.json |

OpenAPI 설명서는 같은 조회를 `/api/open/courses`, `/api/open/courses/{course_id}`(SeoulShelf·TripShelf)와 `/api/open/duty-free`(입국·면세 가이드)로도 제공합니다.

세 서버는 Glama에도 등록되어 있습니다: [SeoulShelf](https://glama.ai/mcp/connectors/dev.pages.seoulshelf-tools/seoul-shelf) · [TripShelf](https://glama.ai/mcp/connectors/dev.pages.tripshelf/trip-shelf) · [입국·면세 가이드](https://glama.ai/mcp/connectors/dev.pages.customs-duty-guide/customs-duty-guide).

---

## 1분 연결

`/connect/` 페이지에 Claude, ChatGPT, Cursor, Claude Code 연결 순서가 9개 언어로 있고, 바로 눌러 보는 「지금 연결해 보기」 버튼이 있습니다.

**Claude(웹·데스크톱)** — 설정 › 커넥터 › Add custom connector. 서버 주소를 붙여 넣고 로그인 방식은 **No sign-in**. Claude 무료 요금제는 커스텀 커넥터를 하나만 넣을 수 있습니다.

**ChatGPT(웹)** — 플러그인 › + › Add custom MCP server. Server URL에 서버 주소를 넣고 No authentication을 고릅니다.

**Cursor** — `~/.cursor/mcp.json`에 추가:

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

## 도구

### SeoulShelf

| 도구 | 인자 | 돌려주는 것 |
|---|---|---|
| `seoulshelf_search_courses` | `place`, `theme`, `days`(1~14), `max_krw_per_person`, `limit`(1~8, 기본 5), `lang` | 추천 코스 270개 중 최대 8개. 일수, 테마, 1인·전체 예상 비용, 같은 일정이 열리는 `open_in_app` 링크 |
| `seoulshelf_get_course_detail` | `course_id`, `lang` | 장소마다 시작·종료 시각, 앞 장소에서 오는 이동 수단과 분, 영업시간, 공식·제휴 예약 링크, 숙소, 2명 기준 비용 내역 |

`theme`(16개): `art`, `beach`, `budget`, `culture`, `family`, `first_time`, `food`, `kpop`, `local`, `nature`, `night`, `photo`, `rainy_day`, `shopping`, `slow`, `solo`.

### TripShelf

| 도구 | 인자 | 돌려주는 것 |
|---|---|---|
| `tripshelf_search_courses` | `place`, `theme`, `days`(1~14), `max_krw_per_person`, `no_rental_car`, `limit`(1~8, 기본 5), `lang` | 추천 코스 695개(21개국 73개 도시) 중 최대 8개. 일수, 테마, 예상 비용, `open_in_app` 링크 |
| `tripshelf_get_course_detail` | `course_id`, `lang` | SeoulShelf와 같은 구조: 장소·시각·이동 수단과 분·영업시간·예약 링크·숙소·비용 내역 |

`theme`(17개): SeoulShelf의 16개에서 `kpop`을 뺀 것에 `golf`, `hot_spring`을 더함.
`no_rental_car: true`는 렌터카를 타는 날이 있는 코스를 뺍니다.

### 입국·면세 가이드

| 도구 | 인자 | 돌려주는 것 |
|---|---|---|
| `get_duty_free_rules` | `to`(필수), `from`(선택), `item`, `lang` | 여행국 면세 한도와 귀국 때 가져올 수 있는 한도, 술·담배 한도, 반입 금지·제한 품목, 입국·세관 신고서와 제출 방법, 한도를 넘었을 때, 쇼핑 택스리펀 규정 |

`item`: `all`(기본), `goods`, `alcohol`, `tobacco`, `restricted`, `entry_form`, `tax_refund`.
`to`는 여행할 나라, `from`은 살고 돌아갈 나라입니다. `from`을 빼면 입국 규정만 돌려줍니다.

### 예약 링크 (통합 입구)

| 도구 | 인자 | 돌려주는 것 |
|---|---|---|
| `get_booking_links` | `course_id`, `kind`(`stay` 또는 `activity`), `lang` | SeoulShelf·TripShelf 코스 하나에 쓰인 숙소·투어·티켓을 일차별로. `official_url`·`official_booking_url`, 있는 경우 판매처 목록과 `affiliate: true`가 붙은 `booking_page`. 숙소·투어·티켓만 다루며 렌터카는 없고, 실시간 가격·예약 가능 여부도 없습니다. |

`kind`는 선택입니다: `stay`는 숙소만, `activity`는 투어·티켓·식당만 돌려줍니다. 빼면 둘 다 돌려줍니다.

### 일정 링크 (통합 입구)

| 도구 | 인자 | 돌려주는 것 |
|---|---|---|
| `build_itinerary_link` | `course_id`, `party_size`(1~9), `start_date`(`YYYY-MM-DD`), `trip_days`(1~14), `days`(바뀐 날만: `{ "day": 1, "places": [...] }`, 하루 최대 4곳, 최대 14일), `lang` | 바뀐 일정을 앱에서 여는 짧은 링크(`open_in_app`, `https://…/s/<코드>`), 확정된 `start_date`·`end_date`, `plan`(날마다 도시와 방문 순서대로의 장소), `notes`, 그 인원·날짜 기준 어림 비용 `estimated_cost`·`cost_breakdown_krw`·`cost_note`, 고른 날짜에 쉬는 중인 장소가 있으면 `closed_on_the_day` 안내 |

`seoulshelf_search_courses`나 `tripshelf_search_courses`가 돌려준 `course_id`에서 시작해 바뀐 날만 보냅니다. 빠진 날은 코스 그대로입니다. `trip_days`를 줄이면 뒤 날이 빠지고, 늘이면 늘린 날의 `days`를 보내야 합니다. `party_size`는 여행 인원입니다(정해지지 않았으면 사용자에게 묻습니다). 장소는 앱이 아는 곳이어야 하고(`get_course_detail`의 이름을 지원 9개 언어 그대로 쓰면 됩니다), 하루의 장소는 한 도시 안이어야 합니다. 링크를 받은 사람은 누구나 열 수 있으니 사용자에게 알리고, 이름·연락처 같은 개인정보는 어느 필드에도 넣지 않습니다.

모든 도구의 `lang`: `en`, `ko`, `ja`, `zh-CN`, `zh-TW`, `es`, `ar`, `fr`, `pt`.

검색 도구에는 `place`와 `theme` 중 하나 또는 둘 다를 넣습니다. `place`는 9개 언어 이름 모두 됩니다(`Seoul`, `서울`, `Tokyo`, `도쿄`, `東京`). `days`, `max_krw_per_person`, `no_rental_car`, `limit`은 선택입니다. 장소와 테마를 모두 빼면 다루는 지역 목록을 돌려줍니다.

### 응답에 들어 있는 것

모든 비용은 `total_krw`(2명이 1실을 쓰는 기준), `per_person_krw`, `total_usd_approx` 세 숫자로 오고, `travellers: 2`와 `exchange_rate_date`가 붙습니다. 응답마다 `data_version`(SeoulShelf·TripShelf) 또는 `last_checked`(입국·면세 가이드), `source`, 공식 링크가 들어 있습니다. `notes`에는 일수나 테마를 바꿔 보여 준 경우, 가격이 어림값이라는 점, `affiliate_booking_urls`가 제휴 링크라는 점이 적혀 있습니다.

### 응답 속 링크

모든 결과에는 `open_in_app` 주소가 들어 있습니다. 같은 코스나 같은 경로를 무료 웹앱에서 열고 날짜·인원·장소를 바꿀 수 있습니다. MCP가 돌려주는 링크에는 `utm_source=mcp&utm_medium=ai_mcp`가, 통합 입구(`/mcp/all`)가 돌려주는 링크에는 `utm_campaign=mcp_all`이 함께 붙습니다. `build_itinerary_link`는 같은 조건으로 앱의 그 일정을 여는 짧은 링크(`/s/<코드>`)를 돌려줍니다.

예약 링크는 종류별로 표시합니다.

- `official_url`, `official_booking_url`: 운영사 공식 페이지(호텔, 궁궐, 전망대 등). 제휴 링크가 아닙니다.
- `affiliate_booking_urls`: 클룩·트립닷컴 같은 예약 제휴사 링크. 응답의 `notes`에 제휴 링크라는 점이 적혀 있습니다.
- `booking_page`(`get_booking_links`): 그 숙소·티켓의 예약 제휴사를 모아 둔 앱 안 페이지. `sellers`와 `affiliate: true`가 붙습니다. 응답의 `notes`에 여행자에게 추가 비용 없이 수수료를 받을 수 있다고 적습니다.

---

## 무엇을 해 주는가

일반적인 AI 일정 답변이 보통 빼먹는 부분입니다.

### 1. 대중교통 단계별 안내

- **MCP가 돌려주는 것과 앱이 더하는 것.** 상세 응답의 장소마다 `travel_from_previous: { "mode": "transit", "minutes": 14 }`이 들어 있습니다 — 거리와 수단으로 어림한 이동 수단과 분입니다. 노선 번호·환승·막차는 MCP 응답에 없고, 구간마다 지도 앱 길찾기가 열리는 링크된 웹앱에 있습니다.
- **공항에서 시내까지 순서대로.** 인천 1·2터미널, 김포, 제주 등 공항마다 어떤 노선·버스 번호를 타고(AREX 공항철도, 도시철도, 6015 같은 리무진 버스 번호), 어디서 내려 갈아타고, 어디서 지하철·도보로 가는지 순서대로 안내합니다. 경로 보기를 누르면 환승역과 출구까지 채워진 지도 길찾기가 열립니다. AREX·리무진·택시·픽업별 요금과 분도 함께 보여 줍니다.
- **장소 사이 모든 구간**을 도보·지하철·버스·택시·차로 각각 재고, 옵션마다 분과 요금을 보여 준 뒤 거리와 인원(1~9명)에 유리한 수단을 고릅니다.
- **교통패스와 손익.** SeoulShelf: 기후동행카드와 T-money, 인천공항에서 서울 들어오는 방법과 요금(AREX 직통·일반, 리무진, 택시, 심야 교통), 심야 택시와 심야버스, 서울에서 부산·경주·제주를 기차·고속버스·항공으로 갈 때의 비교. TripShelf: 19개국 45개 교통패스의 안내와 손익 계산.
- **하루 이동 합계**를 "오늘 이동 N분 · 원 X"로 보여 줍니다.

### 2. 명확한 이동시간 비교와 앞뒤 일정·영업시간 자동 조정

- 구간마다 도보·대중교통·택시·차 이동 시간과 요금을 비교하고, 인원이 바뀌면 다시 계산합니다.
- 장소의 시작 시각이나 머무는 시간을 바꾸면 **뒤 일정이 함께 움직입니다**. 영업시간을 넘기면 카드가 그 자리에서 경고합니다.
- 넣을 수 없는 칸은 까닭을 말해 줍니다: 휴무일, 영업시간, 공항 출발 시각까지 시간이 모자람.
- 변경이 다른 장소와 겹치면 고르게 합니다: 뒤 일정을 미룰지, 빈 시간에 맞출지.
- MCP 상세 응답에서는 장소마다 `travel_from_previous: { "mode": "transit", "minutes": 16 }`이 들어 있습니다.

### 3. 빈 시간 자동 채우기

- **「빈 칸 추천으로 채우기」**는 비어 있는 오전·점심·오후·저녁 칸을 가장 잘 맞는 곳으로 채웁니다: 영업시간과 휴무일을 확인하고, 식사 칸은 식당·시장을 먼저 고르며, 앞 장소에서 대중교통으로 가까운 곳을 우선합니다.
- **남는 여유 시간**도 채웁니다. 장소 사이 또는 하루 끝에 **이동 시간을 빼고 75분 이상** 비면, 앞뒤 장소 가까이에서 그 시각에 문을 연 곳을 추가 장소로 넣습니다. 하루 최대 2곳. 하루는 21:00에 끝나고, 마지막 날은 공항으로 나서는 시각이 하루의 끝입니다.
- MCP 상세 응답에 장소마다 시작·종료 시각과 이동 분이 있으므로, AI가 빈 시간을 계산해 `open_in_app` 링크로 안내합니다. 실제 채우기는 앱의 버튼으로 합니다.

### 4. 공식 예약 링크 바로 연결, 직접 결제 없음

- **사이트는 결제를 받지 않습니다.** 예약 버튼은 운영사나 예약 제휴사 페이지를 엽니다.
- 제휴사 예: 클룩, 트립닷컴, 크리에이트립, 겟유어가이드, DiscoverCars, Bounce, CatchTable. 일부 링크는 제휴 링크이며 그렇게 표시합니다.
- 숙소마다 공식 홈페이지, 공식 예약 페이지, 제휴 예약 링크가 있는 곳은 함께 옵니다.
- 앱에는 여행 전체의 **예약 체크리스트**(「미리 결제·예약할 것」)가 있습니다: 입장권·숙소·투어·이동 중 미리 예약해야 하는 것, 무료인 것, 예약 없이 가는 것, 현장 구매를 구분합니다.

### 5. 출발 공항에서 도착 공항까지 한 번에 확인

입국·면세 가이드는 출발하는 나라와 공항, 도착하는 나라와 공항(터미널 포함)을 고릅니다.

- 여행국 면세 한도와 귀국 때 가져올 수 있는 한도, 술·담배·향수 한도, 반입 금지·제한 품목, 입국·세관 신고서와 제출 방법, 한도를 넘었을 때, 택스리펀 최소 구매액과 절차.
- **공항별 순서와 장소**: 고른 공항·터미널에서 만나는 순서대로 면세점, 입국장 인도장, 세관, 환급 창구 위치를 보여 줍니다. 17개국·지역에서 국제선 정기편이 다니는 공항 전부를 다룹니다(514곳, 52곳은 공항별 확인 순서, 418곳은 확인한 위치). 확인하지 못한 곳은 지어내지 않고 확인하지 못했다고 적습니다.
- 여행 플래너가 고른 공항을 그대로 넘겨주므로, 일정표의 공항 카드에서 같은 공항으로 입국·면세 가이드가 열립니다.
- **항공 지연·결항·탑승 거절·수하물 보상**은 같은 사이트의 두 번째 탭(`/flight/`)에 있습니다: EU261, UK261, 한국 소비자분쟁해결기준, 미국 DOT, 캐나다 APPR, 몬트리올 협약. 금액, 청구 순서, 서류, 기한을 보여 줍니다. 이 탭은 웹 계산기이며 아직 MCP 도구는 아닙니다.

### 6. 출발부터 귀국까지 체크리스트와 신고서 칸별 작성 예시

- **다섯 단계**: 출발국 출국, 여행국 입국, 여행·쇼핑, 여행국 출국, 출발국 입국.
- 단계마다 **할 일 체크리스트**(브라우저에만 저장), 조심할 것, 고른 공항·터미널의 절차 순서, 그 단계의 신고서, 한도·금지가 따로 있습니다.
- **입국·세관 신고서 칸별 작성 예시**(「입국·세관 신고서, 칸별로 이렇게 씁니다」): 실제 양식을 눈으로 보고 맞춘 예시를 HTML로 그려 9개 언어로 보여 줍니다. 칸을 누르면 뜻이 열립니다. 모든 신고서에 공통인 8칸, 예·아니오 4가지, 나라별 신고 방식이 들어 있습니다. 예시 속 여행자는 지어낸 사람이고(여권번호 `M12345678`), 정부 로고·도장은 그리지 않습니다.
- 앱에는 산 물건 목록으로 귀국 세금을 어림하는 계산기, 한국 해외직구 관부가세 계산기, 택스리펀 환급액 계산기, 현지 체크 카드(기내·위탁 반입 금지, 반입 금지 품목, 전압·플러그, 팁, 수돗물, 결제)도 있습니다.
- MCP 응답은 나라마다 `entry_form`, `entry_form_tip`, `entry_form_url`, `official_sources`와 신고서 예시·계산기로 가는 `open_in_app` 링크를 돌려줍니다.

### 7. K-pop · K-beauty · K-food 테마

- **K-pop** — 라이브 테마: `theme: "kpop"`. 예: `seoul-kpop` (서울 K-pop·성수·홍대 2일).
- **K-food** — 라이브 테마: `theme: "food"`. 예: `seoul-food-night`(미식·야경), `seoul-market`(시장·먹거리).
- **K-beauty** — **[준비·확장 중]**. 테마 태그와 코스를 준비하고 있으며 아직 검색되지 않습니다.

### 8. 9개 언어 · 가입 없음 · 무료 · 매일 업데이트 로그

- 앱과 MCP 도구가 **9개 언어**로 동작합니다. `lang`으로 이름·규정·링크의 언어를 고릅니다.
- 일정을 보는 데 **계정도, 앱 설치도 필요 없습니다**. 앱에 저장한 일정은 브라우저에만 남습니다.
- 앱과 MCP 서버는 **무료**입니다.
- **매일 업데이트 로그**: 이 저장소의 [CHANGELOG.md](CHANGELOG.md)는 여행자가 눈으로 알 수 있는 변화만 적습니다 — 새 지역·도시·코스, 바뀐 면세 규정·요금·환율, 끊긴 링크 교체, 오류 수정 — 하루 최대 4줄. 세 사이트의 `/changelog` 페이지는 준비 중입니다.
- **바로 연결.** 계정도, 설치도, API 키도, 결제도 없습니다. `/connect/` 페이지에 클라이언트마다 복사 버튼과 「지금 연결해 보기」 예시 질문이 있습니다.

### 9. 무료 앱에서 일정을 열면 더해지는 것 (MCP 도구 아님)

서버는 일정을 돌려주고, 그 일정이 열리는 무료 앱이 다음을 더합니다.

- **지도·택시·캘린더 링크.** 구간마다 네이버지도·카카오맵·구글 지도 길찾기가 열리고, 택시 버튼은 카카오 T나 우버를 엽니다. 일정은 링크 공유, 인쇄·PDF 저장, `.ics` 캘린더 파일 저장, 구글 캘린더에 추가가 됩니다.
- **이미 낸 금액.** 실제로 낸 금액을 비용에 적을 수 있습니다. SeoulShelf에는 실시간 환율 계산기(원화 대 6개 통화, 카드·환전 수수료 전 중간환율)가 있습니다.
- **빼는 음식.** 두 플래너 모두 피할 음식을 정할 수 있습니다 — 재료 22가지(돼지고기, 소고기, 닭고기, 해산물, 조개·갑각류, 견과류, 참깨, 술, 메밀, 유제품, 매운 음식 등)와 비건·채식·할랄·코셔 프리셋을 9개 언어 평문으로 적습니다. 그 재료로 알려진 식당과 먹자골목은 일정에서 빼고, 국물·양념·공유 주방·인증 여부처럼 확인하지 못하는 것은 확인하지 못했다고 적습니다. MCP 도구는 식이 조건으로 거르지 않으며 도구 설명에도 그렇게 적혀 있으니, AI는 여행자를 앱의 이 설정으로 안내합니다.
- **입국 안내·대사관·안전.** TripShelf에는 나라별 입국 안내(예: 베트남 — 무비자 45일, 90일 e-visa, 도착 3일 전부터 온라인 사전 입국신고), 국가별 대한민국 대사관·영사관과 긴급번호, 외교부 여행경보와 안전 공지가 있습니다. SeoulShelf에는 주한 대사관과 긴급번호 112·119·1330(한국관광공사 관광안내)·1345(비자·체류)가 있습니다.
- **공휴일.** SeoulShelf는 공휴일을 압니다: 궁궐의 정기 휴무일이 공휴일이면 궁궐이 열고, 그다음 첫 평일이 휴무일이 됩니다.
- **코스·나라별 안내 페이지.** SeoulShelf와 TripShelf는 코스별·나라별 안내 페이지를 9개 언어로 제공합니다(`/guide/en/`, `/guide/ko/` …). TripShelf는 도시 사이의 기차·버스·국내선도 다룹니다.

---

## 실전 사용 예시

아래 응답은 모두 2026-12-29 (KST) 라이브 서버가 실제로 돌려준 값입니다. 2027-01-01 (KST) 출력은 맨 위 절에 있습니다. 긴 주소는 `...`로 줄였습니다.

### 예시 1. 서울 2박 3일, K-pop 테마

**AI에게 하는 말:** "서울에서 3일 K-pop 테마로 둘이 갈 일정 짜 주고 비용도 알려 줘."

**호출 1** (일부) — `seoulshelf_search_courses` `{"place": "Seoul", "theme": "kpop", "days": 3, "lang": "ko", "limit": 3}`:

```json
{
  "matches": 1,
  "courses": [
    {
      "course_id": "seoul-kpop",
      "title": "서울 K-pop·성수·홍대 2일",
      "summary": "성수 카페거리, 홍대, 명동 쇼핑을 하루씩 붙여 놓은 동선",
      "cities": ["서울"],
      "days": 2,
      "nights": 1,
      "themes": ["kpop", "shopping"],
      "estimated_cost": {
        "total_krw": 504900,
        "per_person_krw": 252450,
        "total_usd_approx": 377,
        "travellers": 2
      },
      "open_in_app": "https://seoulshelf-tools.pages.dev/?pl=...&lang=ko&utm_source=mcp&utm_medium=ai_mcp#board"
    }
  ],
  "notes": ["No 3-day course matches, so the closest lengths are shown."],
  "source": "Seoul Shelf (https://seoulshelf-tools.pages.dev)",
  "data_version": "2026-12-29",
  "exchange_rate_date": "2026-12-29"
}
```

**호출 2** (일부) — `seoulshelf_get_course_detail` `{"course_id": "seoul-kpop", "lang": "ko"}`:

```json
{
  "course_id": "seoul-kpop",
  "title": "서울 K-pop·성수·홍대 2일",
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
      "city": "서울",
      "stops": [
        { "start": "10:00", "end": "11:30", "name": "북촌한옥마을", "type": "sight", "opening_hours": "10:00-17:00" },
        { "start": "11:50", "end": "12:35", "name": "명동교자", "type": "meal", "opening_hours": "10:30-21:00", "travel_from_previous": { "mode": "transit", "minutes": 16 } },
        { "start": "13:30", "end": "14:30", "name": "성수 카페거리", "type": "sight", "opening_hours": "10:00-23:00", "travel_from_previous": { "mode": "transit", "minutes": 34 } },
        { "start": "17:30", "end": "20:00", "name": "홍대입구", "type": "sight", "opening_hours": "11:00-02:00", "travel_from_previous": { "mode": "taxi", "minutes": 32 } }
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
      "city": "서울",
      "stops": [
        { "start": "09:00", "end": "11:00", "name": "경복궁", "type": "sight", "opening_hours": "09:00-18:00" },
        { "start": "11:30", "end": "13:00", "name": "광장시장", "type": "meal", "opening_hours": "09:00-23:00", "travel_from_previous": { "mode": "transit", "minutes": 16 } },
        { "start": "13:30", "end": "15:30", "name": "N서울타워", "type": "sight", "opening_hours": "10:30-22:30", "travel_from_previous": { "mode": "transit", "minutes": 17 }, "affiliate_booking_urls": ["https://www.klook.com/..."] },
        { "start": "17:30", "end": "19:30", "name": "명동", "type": "sight", "opening_hours": "10:00-22:00", "travel_from_previous": { "mode": "transit", "minutes": 14 } }
      ],
      "transport_krw": 9300
    }
  ],
  "data_version": "2026-12-29"
}
```

**AI가 답할 수 있는 것:** 서울 K-pop 코스는 1박 2일 `seoul-kpop` 하나뿐이고 3일 K-pop 코스는 없어서 가장 가까운 일수가 나왔습니다. 2명 합계 504,900원(1인 252,450원, 약 377달러)이며 이동 33,900, 식비 160,000, RYSE 1박 247,000, 입장·체험 64,000입니다. 1일차는 북촌한옥마을, 명동교자, 성수 카페거리, 홍대입구. 2일차는 경복궁, 광장시장, N서울타워, 명동. 구간 이동은 대중교통 16·34·17·14분, 1일차 마지막 구간은 택시 32분입니다. `open_in_app` 링크를 열면 같은 일정이 열리고 하루를 더 붙일 수 있습니다.

### 예시 2. 도쿄 4일, 대중교통만으로, 예산 포함

**AI에게 하는 말:** "도쿄 4일, 렌터카 없이 대중교통만으로 다닐래. 비용이 얼마나 들어?"

**호출 1** (일부) — `tripshelf_search_courses` `{"place": "Tokyo", "days": 4, "theme": "budget", "no_rental_car": true, "lang": "ko", "limit": 3}`:

```json
{
  "matches": 2,
  "courses": [
    {
      "course_id": "jp.tokyo-first4",
      "title": "도쿄 첫 방문 4일",
      "days": 4, "nights": 3,
      "themes": ["first_time"],
      "estimated_cost": { "total_krw": 746908, "per_person_krw": 373454, "total_usd_approx": 558, "travellers": 2 },
      "open_in_app": "https://tripshelf.pages.dev/?country=jp&preset=tokyo-first4&start=2027-05-12&lang=ko&utm_source=mcp&utm_medium=ai_mcp#board"
    },
    {
      "course_id": "jp.tokyo-nature4",
      "title": "근교 자연과 힐링 4일",
      "days": 4, "nights": 3,
      "themes": ["nature"],
      "estimated_cost": { "total_krw": 1098198, "per_person_krw": 549099, "total_usd_approx": 820, "travellers": 2 },
      "open_in_app": "https://tripshelf.pages.dev/?country=jp&preset=tokyo-nature4&start=2027-05-12&lang=ko&utm_source=mcp&utm_medium=ai_mcp#board"
    }
  ],
  "notes": ["No budget course here, so other themes are shown."],
  "data_version": "2026-12-29"
}
```

**호출 2** — `tripshelf_get_course_detail` `{"course_id": "jp.tokyo-first4", "lang": "ko"}` (일부):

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
      "day": 1, "city": "도쿄",
      "stops": [
        { "start": "09:00", "end": "10:30", "name": "센소지", "opening_hours": "06:00-17:00" },
        { "start": "11:30", "end": "12:45", "name": "스시잔마이", "travel_from_previous": { "mode": "transit", "minutes": 45 } },
        { "start": "13:30", "end": "15:30", "name": "우에노 공원", "opening_hours": "05:00-23:00", "travel_from_previous": { "mode": "transit", "minutes": 33 } },
        { "start": "17:30", "end": "18:00", "name": "시부야 스크램블 교차로", "opening_hours": "24h", "travel_from_previous": { "mode": "transit", "minutes": 45 } }
      ],
      "transport_krw": 14108,
      "stay": { "name": "APA 호텔 신주쿠 가부키초 타워", "estimated_krw_per_night": 145000 }
    }
  ],
  "notes": ["Times are worked out for 2027-05-12 with 2 travellers. Another date or group size changes closing days, transport and cost, so change them in the app after opening the link."]
}
```

**AI가 답할 수 있는 것:** 도쿄에는 `budget` 테마 코스가 없어 다른 테마 4일 코스 두 개가 나왔습니다. `jp.tokyo-first4`는 2명 746,908원(1인 373,454원, 약 558달러), 항공권 제외. 이동 37,384, 식비 168,736, 숙박 3박 435,000, 입장·체험 105,788입니다. 1일차 모든 구간이 대중교통(45·33·45분)이고, 렌터카를 타는 날이 없습니다. 4일 전부 대중교통·도보이며 전체 일정은 `open_in_app` 링크에 있습니다. 교통패스는 앱에서 19개국 45개 패스의 손익을 비교합니다.

### 예시 3. 일본에서 한국으로 입국: 면세 한도와 신고서

**AI에게 하는 말:** "일본에서 한국으로 들어갈 때 면세 한도랑 신고서 알려 줘. 술이랑 담배 기준도."

**호출** — `get_duty_free_rules` `{"to": "KR", "from": "JP", "lang": "ko"}` (일부):

```json
{
  "route": { "from": "일본", "to": "한국" },
  "item": "all",
  "arriving": {
    "country": "한국",
    "applies_to": "visitors arriving",
    "goods_limit": "미화 800달러 (1인, 물품 과세가격 합계)",
    "alcohol": "술 2L 이하이면서 총 400달러 이하 (병 수 제한 없음)",
    "tobacco": "궐련 200개비, 엽궐련 50개비, 궐련형 전자담배 200개비, 전자담배 액상 20ml(니코틴 1% 미만), 기타 전자담배 110g, 그 밖의 담배 250g 중 한 종류만",
    "entry_form": "외국인은 입국신고서(전자 e-Arrival Card 또는 종이), 신고할 물품이 있으면 세관신고서",
    "entry_form_tip": "외국인은 도착 3일 전부터 e-Arrival Card. 다만 2026-12-14부터 2027-01-06까지는(바뀔 수 있음) 온라인 시스템 점검으로 기내나 입국장에서 종이 신고서를 씁니다. K-ETA 소지자·외국인등록자는 제출하지 않고, 신고할 물품이 없으면 세관신고서도 생략합니다.",
    "entry_form_url": "https://www.e-arrivalcard.go.kr/portal/main/index.do",
    "official_sources": [
      "https://www.customs.go.kr/kcs/cm/cntnts/cntntsView.do?cntntsId=829&mi=2837",
      "https://www.law.go.kr/LSW/admRulInfoR.do?admRulSeq=2100000276768",
      "https://www.e-arrivalcard.go.kr/portal/main/index.do"
    ]
  },
  "returning_home": {
    "country": "일본",
    "goods_limit": "20만 엔 (해외에서 산 물건 시가 합계)",
    "alcohol": "3병 (1병 약 760ml)",
    "entry_form": "Visit Japan Web으로 입국·세관 QR 등록, 또는 기내 종이 신고서",
    "if_over_the_limit": { "import_vat_or_gst_percent": 10 }
  },
  "tax_refund_when_shopping": {
    "country": "한국",
    "available": true,
    "minimum_purchase": "1건 15,000원 이상",
    "tax_rate": "부가세 10%",
    "how": "매장 즉시환급(1회 100만 원 미만) · 시내 환급창구 · 공항"
  },
  "open_in_app": "https://customs-duty-guide.pages.dev/?from=JP&to=KR&lang=ko&utm_source=mcp&utm_medium=ai_mcp",
  "last_checked": "2026-12-22"
}
```

**AI가 답할 수 있는 것:** 한국 입국은 1인 미화 800달러까지, 술은 2L 이하이면서 400달러 이하, 담배는 한 종류만. 외국인은 입국신고서(e-Arrival Card 또는 종이)를 내고, 신고할 물품이 있을 때만 세관신고서를 냅니다. 안내된 점검 기간에는 종이 신고서를 쓰도록 되어 있습니다. 일본으로 돌아갈 때는 20만 엔, 술 3병, Visit Japan Web 또는 기내 종이 신고서. 한국 쇼핑 택스리펀은 1건 15,000원부터, 부가세 10%. 링크를 열면 칸별 신고서 예시와 세금 계산기가 있습니다. 최종 판단은 세관이며 공식 링크로 확인하도록 안내합니다.

### 예시 4. 파리에서 인천으로 오는 비행기가 4시간 지연

**물어보는 말:** "파리에서 인천으로 오는 비행기가 4시간 늦었어. 보상받을 수 있을까?"

항공 보상은 입국·면세 가이드의 두 번째 탭 https://customs-duty-guide.pages.dev/flight/?lang=ko 의 웹 계산기이며, 아직 MCP 도구는 아닙니다. 항공편과 지연 시간을 넣으면:

- **적용 규정:** EU 공항에서 출발하므로 EU261.
- **거리:** 인천–파리 샤를드골 8,970km(3,500km 초과).
- **최종 목적지 도착 지연:** 4시간 이상이면 1인 600유로, 3시간 이상 4시간 미만이면 50%인 300유로.
- **예외:** 기상·공항·관제 사정은 항공사의 정액 보상 면책 사유이지만, 기다리는 동안 식사·음료와 필요한 숙박·이동은 항공사가 제공해야 합니다. 5시간 이상 기다리면 탑승하지 않고 항공권 전액 환불을 고를 수 있습니다.
- **청구:** 항공사 홈페이지·이메일로 서면 청구하며 금액, 항공편, 지연 시간, 대체편, 지출 영수증을 적습니다. 시효는 나라별 법에 따르고(1~6년), 2027-10-23부터는 개정 규정(EU 2026/2202)에 따라 출발일로부터 9개월 안에 청구합니다.
- 같은 페이지에서 UK261, 한국 소비자분쟁해결기준, 미국 DOT, 캐나다 APPR, 몬트리올 협약(수하물 지연·파손·분실)을 비교하고 청구 순서와 서류를 보여 줍니다.

### 예시 5. 남는 오후 2시간, 빈 시간 채우기

**AI에게 하는 말:** "서울 일정 1일차에 14:30부터 17:30까지 비어 있어. 근처에서 채울 만한 곳 있어?"

**빈 시간을 찾는 법** — `seoulshelf_get_course_detail` `seoul-kpop` (일부):

```json
{
  "day": 1,
  "stops": [
    { "start": "13:30", "end": "14:30", "name": "성수 카페거리" },
    { "start": "17:30", "end": "20:00", "name": "홍대입구", "travel_from_previous": { "mode": "taxi", "minutes": 32 } }
  ]
}
```

빈 시간 = 17:30 − 14:30 − 이동 32분 = **148분**. 75분 이상이므로 플래너의 **「빈 칸 추천으로 채우기」**가 그 사이에 추가 장소를 넣을 수 있습니다: 그 시각에 문을 열었고, 앞 장소와 뒤 장소 모두에서 가깝고, 그 시간대에 맞는 곳(쇼핑·카페·명소). 하루 최대 2곳. 하루는 21:00에 끝나고 마지막 날은 공항 출발 시각이 끝입니다.

**AI가 하는 일:** 상세 응답에서 빈 시간의 길이와 위치를 읽어 알려 주고 `open_in_app` 링크를 줍니다. 앱에서 「빈 칸 추천으로 채우기」를 누르면 빈 시간과 빈 칸을 한 번에 채우고, 마지막 날은 공항으로 나서기 전까지만 채웁니다.

---

## 다루는 범위 — 2027-01-01 (KST) 기준

| 앱 | 범위 | 코스·내용 | 추가 |
|---|---|---|---|
| **SeoulShelf** | 한국 24개 지역: 서울, 부산, 제주, 경주, 안동, 전주, 강릉, 속초, 수원, 인천(강화 포함), 대전, 대구, 여수, 통영, 거제, 목포, 춘천, 단양, 군산, 담양, 포항, 양양, 평창, 울릉도 | 추천 코스 270개(한 지역 안 264개, 여러 지역 연결 6개) | 계산기 8개 |
| **TripShelf** | 21개국 73개 도시: 베트남, 일본, 중국, 대만, 필리핀, 라오스, 태국, 싱가포르, 홍콩, 프랑스, 이탈리아, 스페인, 체코, 독일, 스위스, 오스트리아, 포르투갈, 미국, 캐나다, 영국, 호주 (유럽 여러 나라 안내 별도) | 추천 코스 695개 | 19개국 45개 교통패스 손익 비교, 계산기 7개 |
| **입국·면세 가이드** | 17개국·지역: 한국, 일본, 중국, 대만, 홍콩, 태국, 베트남, 필리핀, 싱가포르, 라오스, 미국, 캐나다, 영국, 호주, 유럽연합(EU), 프랑스, 스위스 | 다섯 단계 안내, 국제선 정기편 공항, 신고서 예시, 세금·환급 계산기 | 항공 보상 탭: EU261, UK261, 한국, 미국 DOT, 캐나다 APPR, 몬트리올 협약 |

내부의 공개 POI 묶음은 도시 데이터셋 117개를 담고 있고, 위 TripShelf 선택기와 코스는 검증된 73개 도시를 씁니다.

**SeoulShelf 계산기 8개:** 기후동행카드·T-money · 인천공항에서 서울로 오는 방법과 요금 · 하루 예산 · eSIM·포켓 와이파이 · 심야 택시·심야버스 · 신발·옷 사이즈와 220V 콘센트 · 쇼핑 택스리펀 · 서울에서 부산·경주·제주(기차·고속버스·항공).

**TripShelf 계산기 7개:** 면세한도·관부가세 · 팁·더치페이 · 교통패스 손익 · eSIM·로밍·와이파이 · 택스리펀 실수령액 · 전압·플러그·사이즈 · 환전·카드 실제 비용.

---

## 자료와 정확도

- 장소: 한국관광공사 공개 자료, 장소·숙소·교통 운영사 공식 페이지(영업시간·요금·운임), 지도는 OpenStreetMap.
- 주재 대사관·긴급번호: 공관 페이지와 외교부 목록.
- 면세·세관·환급 규정: 각국 세관 공식 안내와 신고서, 공항 공식 안내. 항공 보상은 규정 원문과 감독기관 안내.
- 안전: TripShelf는 외교부 해외안전여행 여행경보·안전 공지를 씁니다.
- **어림값:** 비용은 2명이 1실을 쓰는 기준의 원화 어림값이고 항공권은 빠져 있습니다(SeoulShelf는 첫 도시까지 가는 교통비 제외). 영업시간과 가격은 바뀝니다.
- 응답마다 `data_version`(SeoulShelf·TripShelf), `exchange_rate_date`, `last_checked`(입국·면세 가이드)와 `source`, 공식 링크가 들어 있습니다.
- 최종 판단은 세관과 항공사이며 화면에도 그렇게 적혀 있습니다.

## 개인정보와 안전

- **읽기 전용, 로그인 없음, API 키 없음.** 정보와 링크만 돌려주며 예약·결제 도구는 없습니다. `build_itinerary_link`는 돌려주는 짧은 공유 링크 하나만 저장하고(코스, 날짜, 인원, 언어, 장소 — 이름·연락처 없음), 링크를 받은 사람은 누구나 열 수 있습니다.
- **개인정보를 묻지도 저장하지도 않습니다.** 앱에 저장한 일정이나 질문 기록을 보지 않습니다.
- **익명 호출 합계.** 공개 MCP 입구 네 곳은 어떤 도구가 쓰이는지 보려고 호출 횟수를 모읍니다 — 호출 종류(`initialize`, `tools/list`, `tools/call:<도구 이름>`)와 언어만입니다. IP 주소, 요청 인자, 결과는 저장하지 않습니다 (PR #294, 2027-01-01 머지; 2027-01-01 10:20 KST 점검 기준 배포 대기 중).
- 호출 속도 제한: 한 위치에서 1분에 60회.
- 응답에는 물어본 결과만 들어 있습니다. 좌표·주소·장소 번호·개별 입장료 표는 없습니다. 원본 자료 파일은 밖에서 열리지 않습니다.
- **결제:** 없습니다. 예약 링크는 운영사나 예약 제휴사 페이지를 열고, 제휴 링크는 그렇게 표시합니다.

## 로드맵

| 상태 | 항목 |
|---|---|
| **[라이브]** | **통합 MCP 입구** — 한국 여행(24개 지역, 270개 코스), 해외 여행(21개국, 73개 도시, 695개 코스), 입국·면세(17개국·지역)를 한 주소로: `https://tripshelf.pages.dev/mcp/all` (한 서버에 7개 도구, `get_booking_links`·`build_itinerary_link` 포함). 위의 개별 서버 3곳은 그대로 유지. |
| [준비·확장 중] | **K-beauty 테마**(테마 태그와 코스, SeoulShelf). K-pop과 K-food는 라이브. |
| [준비·확장 중] | **입국·면세 가이드 개별 국가 페이지** — 이탈리아, 스페인, 체코, 독일, 오스트리아, 포르투갈과 각국 주요 국제공항. 현재 이 6개국은 EU 공통 규정으로만 다룹니다. TripShelf의 21개국에 맞춥니다. |
| [준비·확장 중] | 세 사이트의 **`/changelog` 페이지** ([CHANGELOG.md](CHANGELOG.md)와 같은 내용). |
| **[라이브]** | 공식·예약 링크용 짧은 리다이렉트(`/go/<코드>`)와 `build_itinerary_link`가 돌려주는 짧은 일정 링크(`/s/<코드>`). |
| 아직 MCP 도구 아님 | 항공 지연·결항·수하물 보상(웹 `/flight/`에서 제공). |

## 이 저장소

[MIT 라이선스 클라이언트 SDK](sdk/README.ko.md), 문서와 연동 예제가 있습니다: `README.md`, `README_KO.md`, `CHANGELOG.md`, `huggingface-card.md`, [`examples/`](examples/) (Claude Desktop / Cursor 설정, Python·Node 클라이언트). 앱 소스 코드, 장소·요금 자료, 개인정보는 없습니다.

## 링크

- SeoulShelf — https://seoulshelf-tools.pages.dev/ · MCP `https://seoulshelf-tools.pages.dev/mcp` · 연결 안내 https://seoulshelf-tools.pages.dev/connect/
- TripShelf — https://tripshelf.pages.dev/ · MCP `https://tripshelf.pages.dev/mcp` · 연결 안내 https://tripshelf.pages.dev/connect/
- 입국·면세 가이드 — https://customs-duty-guide.pages.dev/ · 항공 보상 https://customs-duty-guide.pages.dev/flight/ · MCP `https://customs-duty-guide.pages.dev/mcp` · 연결 안내 https://customs-duty-guide.pages.dev/connect/
- English README — [README.md](README.md)
- 업데이트 로그 — [CHANGELOG.md](CHANGELOG.md)
- Hugging Face 카드 — [huggingface-card.md](huggingface-card.md)
