import { inputs } from './inputs.mjs';

export const endpoint = 'https://tripshelf.pages.dev/mcp/all';
export const tools = Object.freeze({
  "searchKorea": "seoulshelf_search_courses",
  "koreaDetail": "seoulshelf_get_course_detail",
  "searchWorld": "tripshelf_search_courses",
  "worldDetail": "tripshelf_get_course_detail",
  "dutyFree": "get_duty_free_rules",
  "itinerary": "build_itinerary_link"
});

export class ShelfError extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'ShelfError';
    this.code = code;
    Object.assign(this, details);
  }
}

function validate(schema, v, field = 'arguments') {
  const reject = () => { throw new ShelfError('INPUT', 'Invalid ' + field); };
  switch (schema.type) {
    case 'object': {
      if (!v || typeof v !== 'object' || Array.isArray(v)) reject();
      for (const key of schema.required || []) {
        if (!Object.hasOwn(v, key)) throw new ShelfError('INPUT', 'Missing ' + field + '.' + key);
      }
      for (const [k, value] of Object.entries(v)) {
        if (!Object.hasOwn(schema.properties, k)) reject();
        validate(schema.properties[k], value, field + '.' + k);
      }
      break;
    }
    case 'array':
      if (!Array.isArray(v) || v.length > schema.maxItems) reject();
      v.forEach((item,i) => validate(schema.items, item, field + '[' + i + ']'));
      break;
    case 'integer':
      if (!Number.isSafeInteger(v) || v < schema.minimum || v > schema.maximum) reject();
      break;
    case 'boolean': if (typeof v !== 'boolean') reject(); break;
    case 'string':
      if (typeof v !== 'string' || !v.trim() || v.length > schema.maxLength ||
          (schema.enum && !schema.enum.includes(v)) ||
          (schema.pattern && !new RegExp(schema.pattern).test(v))) reject();
      if (field.endsWith('.start_date')) {
        const d = new Date(v + 'T00:00:00Z');
        if (!Number.isFinite(+d) || d.toISOString().slice(0, 10) !== v) reject();
      }
      break;
    default: reject();
  }
}

// The hosted service accepts independent, stateless JSON-RPC requests.
// Do not retry automatically: itinerary creation may store a share link.
const send = globalThis.fetch?.bind(globalThis);
export function createShelf(config = {}) {
  if (!config || typeof config !== 'object' || Array.isArray(config) || Object.keys(config).some(k => k !== 'timeoutMs'))
    throw new ShelfError('CONFIG', 'Only timeoutMs is configurable');
  const { timeoutMs = 15000 } = config;
  if (typeof send !== 'function' || !Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 120000)
    throw new ShelfError('CONFIG', 'Provide fetch and a timeout of 1–120000 ms');
  let sequence = 0;
  async function rpc(method, params, { signal } = {}) {
    const id = ++sequence;
    const ctrl = new AbortController();
    const cancel = () => ctrl.abort();
    if (signal?.aborted) throw new ShelfError('ABORT', 'Cancelled');
    signal?.addEventListener('abort', cancel, { once: true });
    const timer = setTimeout(cancel, timeoutMs);
    try {
      const res = await send(endpoint, {
        method: 'POST', cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
        body: JSON.stringify({ jsonrpc: '2.0', id, method, params }), signal: ctrl.signal
      });
      if (!res.ok) throw new ShelfError('HTTP', 'HTTP ' + res.status, {
        status: res.status, retryAfter: res.headers.get('retry-after') || undefined
      });
      let json;
      try { json = await res.json(); } catch (e) {
        if (ctrl.signal.aborted) throw e;
        throw new ShelfError('RESPONSE', 'Expected a JSON response');
      }
      if (json?.jsonrpc !== '2.0' || json.id !== id) throw new ShelfError('RESPONSE', 'Unexpected RPC response');
      if (json.error) throw new ShelfError('RPC', 'RPC failed', { rpcCode: json.error.code });
      const r = json.result;
      if (method === 'tools/list') {
        if (!Array.isArray(r?.tools)) throw new ShelfError('RESPONSE', 'Missing tools');
        return freezeTree(r.tools.filter(t=>Object.values(tools).includes(t?.name)).map(t=>({name:t.name,inputSchema:inputs[t.name]})));
      }
      const text = r?.content?.find?.(part => part.type === 'text')?.text;
      if (r?.isError) throw new ShelfError('TOOL', 'Tool failed; check course or search criteria');
      let value = r?.structuredContent;
      if (value == null && text) { try { value = JSON.parse(text); } catch { /* handled below */ } }
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new ShelfError('RESPONSE', 'Missing tool data');
      return project(value, params);
    } catch (e) {
      if (e instanceof ShelfError) throw e;
      if (signal?.aborted) throw new ShelfError('ABORT', 'Cancelled');
      if (ctrl.signal.aborted) throw new ShelfError('TIMEOUT', 'Request timed out');
      throw new ShelfError('NETWORK', 'Cannot reach Shelf Travel');
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', cancel);
    }
  }
  const client = { listTools: options => rpc('tools/list', {}, options) };
  for (const [method,name] of Object.entries(tools)) {
    client[method] = async (args = {}, options) => {
      let data;
      try { data = JSON.parse(JSON.stringify(args)); } catch { throw new ShelfError('INPUT', 'Expected JSON arguments'); }
      validate(inputs[name], data);
      return rpc('tools/call', { name, arguments: data }, options);
    };
  }
  return Object.freeze(client);
}

function freezeTree(item) {
  if (item && typeof item === 'object' && !Object.isFrozen(item)) {
    for (const value of Object.values(item)) freezeTree(value);
    Object.freeze(item);
  }
  return item;
}
freezeTree(inputs);

// Keep the optional route out of JSON, templates and LLM context by default.
// Booking information is a separate UI action, never a vendor URL in course JSON.
const guides = new WeakMap();
const noGuides = Object.freeze([]);
export function bookingGuides(detail) { return guides.get(detail) || noGuides; }
function collectGuides(detail,raw,world,requested) {
  if (!detail.itinerary) return;
  const origin = world ? 'https://tripshelf.pages.dev' : 'https://seoulshelf-tools.pages.dev';
  const results=[];
  const add=(place,visible,day,stopIndex)=>{
    const href=place?.affiliate_booking_page;
    if (!visible?.name || typeof href!=='string' || !href.startsWith(origin+'/go/')) return;
    const match=/^([a-z2-7]{8})\?lang=(en|ko|ja|zh-CN|zh-TW|es|ar|fr|pt)$/.exec(href.slice(origin.length+4));
    if (!match || href!==origin+'/go/'+match[0] || (requested && match[2]!==requested)) return;
    results.push({day,stopIndex,kind:stopIndex===null?'stay':'stop',name:visible.name,
      app:detail.source,href,rel:'sponsored noopener noreferrer',
      label:match[2]==='ko'?'예약 정보 확인하기':'View booking information',
      disclosure:match[2]==='ko'?'안내 페이지에서 제휴 링크로 예약하면 추가 부담 없이 Shelf가 수수료를 받을 수 있습니다.':'Shelf may earn a commission on affiliate bookings on the guide page, at no extra cost to you.'});
  };
  detail.itinerary.forEach((day,i)=>{
    const original=raw.itinerary[i];
    day.stops.forEach((stop,j)=>add(original.stops[j],stop,day.day,j));
    add(original.stay,day.stay,day.day,null);
  });
  guides.set(detail,freezeTree(results));
}

const routes = new WeakMap();
export function courseLink(course) { return routes.get(course) || null; }
function readRoute(result, world) {
  const raw = result.open_in_app;
  if (typeof raw !== 'string') return null;

  const origin = world ? 'https://tripshelf.pages.dev' : 'https://seoulshelf-tools.pages.dev';
  if (!raw.startsWith(origin + '/?') || /[\s\\]/.test(raw)) return null;
  let u;
  try { u = new URL(raw); } catch { return null; }
  if (u.origin !== origin || u.pathname !== '/' || u.hash !== '#board') return null;
  const q = u.searchParams;
  const allowed = ['lang','utm_source','utm_medium','utm_campaign',...(world ? ['country','preset','start'] : ['pl'])];
  for (const k of q.keys()) if (!allowed.includes(k) || q.getAll(k).length !== 1) return null;
  if (world) {
    const [region,...key] = result.course_id.split('.');
    if (q.get('country') !== (region === 'vn' ? 'sea' : region) || q.get('preset') !== key.join('.')) return null;
   } else if (!q.get('pl')) return null;
  if ([...q.values()].some(v=>/[\\/:?#&=\s]/u.test(v))) return null;
  return Object.freeze({app:world?'TripShelf':'SeoulShelf',href:raw,rel:'noopener noreferrer'});
}
function invalid() { throw new ShelfError('RESPONSE','Inconsistent course data'); }
const plain = v => typeof v==='string' && !/(?:https?:|www\.|\/go\/|affiliate_|booking_page|\b(?:klook|trip\.com|getyourguide|viator|kkday)\b)/i.test(v);
function pick(src, keys) {
  const dst = {};
  for (const key of keys.split(' ')) {
    const v = src?.[key];
    if (plain(v) || typeof v==='boolean' || Number.isFinite(v)) dst[key]=v;
  }
  return dst;
}
const costKeys='total_krw per_person_krw travellers total_usd_approx';
const categoryKeys='transport food accommodation admissions_and_tours';
function dayData(row) {
  if (!Number.isInteger(row?.day) || !Array.isArray(row.stops)) invalid();
  const out=pick(row,'day city rental_car transport_krw');
  if(row.transfer) out.transfer=pick(row.transfer,'from to mode depart arrive minutes');
  if(row.stay) out.stay=pick(row.stay,'name estimated_krw_per_night');
  out.stops=row.stops.map(stop=>{
    const item=pick(stop,'start end name type opening_hours');
    if (!item.name) invalid();
    if(stop.travel_from_previous) item.travel_from_previous=pick(stop.travel_from_previous,'mode minutes');
    return item;
  });
  return out;
}
function courseData(raw,world,detail) {
  const out=pick(raw,'course_id title summary days nights country rental_car_days');
  if (typeof out.course_id!=='string' || !out.title || !raw.estimated_cost) invalid();
  for (const k of ['cities','themes']) if(Array.isArray(raw[k])) out[k]=raw[k].filter(plain);
  out.estimated_cost=pick(raw.estimated_cost,costKeys);
  if (!['total_krw','per_person_krw','travellers'].every(k=>Number.isFinite(out.estimated_cost[k]))) invalid();
  if (detail) {
    Object.assign(out, pick(raw,'example_start_date data_version exchange_rate_date'));
    if(raw.cost_breakdown_krw) out.cost_breakdown_krw=pick(raw.cost_breakdown_krw,categoryKeys);
    if(Array.isArray(raw.itinerary)) out.itinerary=raw.itinerary.map(dayData);
    out.summary_only=!out.itinerary?.length;
  }
  const route=readRoute(raw,world);
  if(route) routes.set(out,route);
  return out;
}
function project(raw,{name,arguments:args}) {
  // Separate, explicit opt-ins. These two tools are never used by the course UI.
  if(name===tools.dutyFree || name===tools.itinerary) return freezeTree(raw);
  const world=name===tools.searchWorld || name===tools.worldDetail;
  const detail=name===tools.koreaDetail || name===tools.worldDetail;
  let result;
  if(detail) {
    if(raw.course_id!==args.course_id) invalid();
    result=courseData(raw,world,true);
  } else {
    if(!Array.isArray(raw.courses) || !Number.isInteger(raw.matches)) invalid();
    result=pick(raw,'matches data_version exchange_rate_date');
    result.courses=raw.courses.map(row=>courseData(row,world,false));
  }
  result.source=world?'TripShelf':'SeoulShelf';
  result.cost_note=world?'Estimate in KRW. Flights to the destination excluded.':'Estimate in KRW. Travel to the first city excluded.';
  const missing=raw.cost_note?.match?.(/Not priced: [^.]+\./)?.[0];
  if (missing && plain(missing)) {result.unpriced=missing; result.cost_note+=' '+missing;}
  if(detail) collectGuides(result,raw,world,args.lang);
  return freezeTree(result);
}
