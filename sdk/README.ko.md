# Shelf Travel SDK 0.5.0

여행 코스, 일별 방문 순서, 숙소, 구간별 이동 시간과 비용을 자체 화면에 보여 줍니다. 앱 연결은 선택입니다. Node.js 20 이상 또는 최신 브라우저, ESM, 실행 의존성 없음. GitHub에서 소스 코드로 제공합니다. npm에 실수로 게시되지 않도록 private 설정을 유지합니다.

[다국어 데모](https://cyscys14.github.io/seoulshelf-mcp/)에서 도쿄·부산·방콕 일정과 자바스크립트 호출 예제를 한 화면에서 확인하세요. 설치나 API 키 없이 영어·일본어·스페인어로 이용할 수 있습니다.

## 데모 실행 (Node.js 20 이상)

```sh
git clone --depth 1 https://github.com/CYSCYS14/seoulshelf-mcp.git
cd seoulshelf-mcp/sdk
npm test
npm start
```

별도 패키지를 설치할 필요가 없습니다. 터미널에 표시된 로컬 주소를 열거나, 저장소를 내려받아 [demo.html](demo.html)을 브라우저에서 여세요. 데모는 운영 서비스에 연결하고 테스트는 오프라인에서 실행됩니다.

## 장소별 예약 안내 (0.5.0)

웹 예제는 예약 안내가 있는 방문지와 숙소 옆에 ‘예약 정보 확인하기’를 표시합니다. 사용자가 직접 열면 SeoulShelf 또는 TripShelf의 해당 장소 안내 페이지로 이동하고 거기서 판매처를 선택합니다. 제휴사로 자동 이동하거나 결제하지 않습니다. 안내 주소가 없거나 유효하지 않으면 버튼을 표시하지 않습니다. 일정 편집 링크와 별개입니다.

bookingGuides(data)를 원본 상세 결과에 호출하세요. 일차 day(1부터), stopIndex(0부터, 숙소는 null), kind, name으로 위치를 맞추고 label과 disclosure를 함께 표시하세요. href와 rel을 그대로 사용하며 새 탭에서 여세요. 배열에는 판매처 링크, 추적 번호 또는 업체명이 없습니다. 복사·직렬화 전에 읽어야 합니다. 일반 데이터만으로도 일정과 비용을 표시할 수 있습니다. 제3자 화면이 버튼을 유지하도록 강제하는 기능은 없습니다.

MIT 라이선스는 클라이언트 코드에만 적용되며 제휴 권한을 부여하지 않습니다. 예약 안내를 활성화하기 전에 해당 채널에 적용되는 제휴 조건을 확인하세요. 수수료 정산은 보장되지 않습니다.

## 바로 사용

sdk 폴더 안에서 아래 코드를 .mjs 파일로 실행하세요. 국내는 searchKorea / koreaDetail, 해외는 searchWorld / worldDetail입니다. 코스 ID는 검색 결과를 사용합니다. 출력 자료는 읽기 전용이며 HTML이 아닌 텍스트로 표시하세요.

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

검색은 place, theme, days, max_krw_per_person, limit(1~8), lang을 지원하며 해외는 no_rental_car도 지원합니다. 목록은 matches와 courses를 돌려줍니다. 검색 결과에 없는 코스를 추측하지 마세요. 조건, 반환 형식과 언어는 index.d.mts 참고.

- 일정: itinerary[].stops의 start, end, name, opening_hours 및 travel_from_previous(이전 장소에서의 이동 수단·분)는 제공되는 범위에서 사용합니다. stay와 도시 간 transfer는 선택 항목입니다. summary_only가 참이면 요약만 보여 주세요. 요청이 많을 때 상세가 제한될 수 있습니다.
- 예상 비용: estimated_cost의 travellers, total_krw 및 per_person_krw를 함께 표시합니다. cost_breakdown_krw는 숙박·식비·교통·입장/투어 합산 항목입니다. 숙소 1박 금액과 일별 교통비를 합계에 다시 더하지 마세요. 누락은 0원이 아닙니다. unpriced가 있으면 별도 고지하세요. 국내 첫 도시까지 교통비, 해외 목적지행 항공료 제외. 예시 날짜와 인원 기준으로, 실제 예약 가능 여부·요금이 아닙니다.
- 편집 연결: 검색 카드 하나 또는 상세 응답 원본으로 courseLink를 호출하면 {app,href,rel} 또는 null입니다. 생략해도 일정 조회에 영향이 없습니다. 직렬화·복사 전에 추출해 별도 버튼에서만 사용하세요. href를 바꾸거나 자동으로 열지 마세요. 링크가 없으면 버튼도 생략합니다.
- 챗봇: examples/chatbot.mjs의 travelCard('busan-coast','kr')는 data와 해당하는 guides를 분리합니다. 세 번째 인자 {guides:false}는 안내 제외, {planner:true}는 편집 action 추가입니다. 모델에는 data만, 화면에는 별도 버튼과 고지를 전달하세요. 대화 전문이나 개인 정보를 보내지 마세요.

## 예제와 데이터 경계

권장: npm start 실행 후 터미널 주소를 여세요. examples/server.mjs는 로컬 예제이며 검색과 상세 4개 메서드만 허용합니다. POST /course에 JSON {"method":"koreaDetail","args":{"course_id":"busan-coast","lang":"ko"}}를 보내면 {data}만 반환합니다. 상세 요청에 planner:true를 추가해야 검증된 route가 함께 반환됩니다. guides:true는 상세 결과에 안내가 있을 때만 guides를 추가합니다. 웹 예제는 두 옵션을 모두 사용합니다. 외부 공개 전 인증·요청 제한을 별도로 구현하세요.

단일 demo.html은 인터넷에 연결된 브라우저에서 여는 예제입니다. npm run demo로 재생성합니다. 직접 호출 방식은 기존 통합 MCP 원본 응답(제휴 관련 필드 포함)이 브라우저 네트워크에 도착한 뒤 SDK가 필요한 필드만 선별합니다. 원본을 브라우저에 보내지 않으려면 서버 예제를 사용하세요. SDK는 운영 MCP의 다른 호출이나 개조된 클라이언트를 통제하지 않습니다.

## 0.3에서 이전

bookings, bookingLinks, bookingActions, renderBookings를 제거했습니다. 코스 조회에서 open_in_app 대신 courseLink(상세 결과)를 쓰세요. 코스의 원본 notes와 외부 URL은 반환하지 않습니다. listTools는 지원 도구명과 입력 규격만 반환합니다. 별도의 dutyFree와 itinerary는 기존 응답 형식이며 웹 예제에서는 호출하지 않습니다. itinerary는 공유 링크를 저장할 수 있어 사용자가 요청했을 때만 호출하세요.

## 운영과 시험

https://tripshelf.pages.dev/mcp/all 에 매번 POST합니다. 데이터 동봉·영구 캐시·자동 재시도·자동 이동이 없습니다. 운영 배포 성공 후 다음 조회부터 반영되며 기존 응답은 자동 치환되지 않습니다. data_version은 자료 버전입니다. 새로고침은 선택한 코스만, 검색은 목록도 다시 조회합니다. ShelfError.code와 status를 확인하고 429이면 retryAfter를 따르세요. 두 번째 인자 {signal}로 취소할 수 있습니다. npm test는 오프라인, npm run smoke는 운영 읽기 검사입니다.

MIT는 클라이언트 코드에만 적용됩니다. 서버, 여행 자료, 상표, 제휴 계약, 무제한 호출 및 재판매 권한을 포함하지 않습니다.
