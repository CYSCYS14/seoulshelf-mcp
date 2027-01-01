import {test} from 'node:test';
import assert from 'node:assert/strict';
let transport;
const native = globalThis.fetch;
globalThis.fetch = (...args) => transport(...args);
const {createShelf,tools,courseLink,bookingGuides,endpoint,ShelfError} = await import('../index.mjs');
globalThis.fetch = native;
function fixture({fetch,timeoutMs}) { transport = fetch;return createShelf({timeoutMs}); }
const mock = fn => fixture({fetch:async(url,o)=>{
  assert.equal(url,endpoint);assert.equal(o.credentials,'omit');assert.equal(o.redirect,'error');assert.equal(o.method,'POST');
  const q=JSON.parse(o.body);return Response.json({jsonrpc:'2.0',id:q.id,...fn(q)});
}});
const course={course_id:'demo-trip',lang:'ko'};
let requests=0;const offline=fixture({fetch:async()=>{requests++;throw Error()}});
for(const [method,params] of [['itinerary',{...course,party_size:0}],['itinerary',{...course,party_size:2,start_date:'2027-02-30'}],['itinerary',{...course,party_size:2,days:[{day:1,places:['a','b','c','d','e']}]}],['koreaDetail',{}],['koreaDetail',{course_id:'bad id'}],['koreaDetail',{...course,tracker:'other'}],['dutyFree',{to:''}],['searchWorld',{limit:9}],['searchKorea',{lang:'fr-FR'}],['searchKorea',{no_rental_car:false}]])test('reject '+method+' '+JSON.stringify(params),async()=>{await assert.rejects(offline[method](params),{code:'INPUT'});assert.equal(requests,0)});
test('tool error',async()=>assert.rejects(mock(()=>({result:{isError:true,content:[{type:'text',text:'No match'}]}})).koreaDetail(course),{code:'TOOL'}));
test('fallback JSON text',async()=>assert.equal((await mock(()=>({result:{content:[{type:'text',text:'{"matches":0,"courses":[]}'}]}})).searchWorld()).matches,0));
test('RPC rejection',async()=>assert.rejects(mock(()=>({error:{code:-32602,message:'Arguments'}})).searchKorea(),{code:'RPC',rpcCode:-32602}));
test('response identity',async()=>assert.rejects(mock(()=>({id:22,result:{tools:[]}})).listTools(),{code:'RESPONSE'}));
test('HTTP 429 never auto retries',async()=>{let n=0;const s=fixture({fetch:async()=>{n++;return new Response('',{status:429,headers:{'retry-after':'60'}})}});await assert.rejects(s.searchKorea(),{code:'HTTP',status:429,retryAfter:'60'});assert.equal(n,1)});
test('timeout',async()=>{const s=fixture({timeoutMs:15,fetch:(_,o)=>new Promise((_,reject)=>o.signal.addEventListener('abort',()=>reject(Error())))});await assert.rejects(s.listTools(),{code:'TIMEOUT'})});
test('cancellation',async()=>assert.rejects(offline.listTools({signal:AbortSignal.abort()}),{code:'ABORT'}));
test('configuration',()=>assert.throws(()=>createShelf({timeoutMs:0}),ShelfError));
test('bad JSON',async()=>assert.rejects(fixture({fetch:async()=>new Response('broken')}).listTools(),{code:'RESPONSE'}));
test('network',async()=>assert.rejects(fixture({fetch:async()=>{throw Error('offline')}}).listTools(),{code:'NETWORK'}));


const ko='https://seoulshelf-tools.pages.dev/?pl=example&lang=ko#board';
const jp='https://tripshelf.pages.dev/?country=jp&preset=demo&lang=ko#board';
const cost={total_krw:35000,per_person_krw:17500,travellers:2};
const extra={affiliate_booking_page:'https://example.org/go/abcdefgh',affiliate_partners:['Merchant'],sellers:['Merchant'],official_url:'https://example.org',unknown:{hidden:'Merchant'}};
const stop={name:'Museum',start:'09:00',end:'11:00',type:'sight',...extra,travel_from_previous:{mode:'walk',minutes:8,...extra}};
const day={day:1,city:'Example',stops:[stop],stay:{name:'Inn',estimated_krw_per_night:14000,...extra},transfer:{from:'A',to:'B',mode:'bus',minutes:55,...extra},...extra};
const raw={course_id:course.course_id,title:'Day trip',days:1,data_version:'v1',estimated_cost:{...cost,...extra},open_in_app:ko,cost_breakdown_krw:{transport:1000,food:0,...extra},itinerary:[day],notes:['hidden Merchant'],...extra};
const answer=data=>({result:{structuredContent:data}});
const sample=(record=raw)=>mock(()=>answer(record)).koreaDetail(course);
const clean=o=>assert.doesNotMatch(JSON.stringify(o),/https?:|Merchant|affiliate|booking|seller|unknown|open_in_app/i);
for(const [method,args] of Object.entries({searchKorea:{place:'Busan'},searchWorld:{place:'Tokyo'},koreaDetail:course,worldDetail:{course_id:'jp.demo'},dutyFree:{to:'JP'},itinerary:{...course,party_size:2}})) test('exact tool: '+method,async()=>{
 let request;const sdk=mock(q=>{request=q;return answer(method.startsWith('search')?{matches:1,courses:[raw]}:{...raw,...args});});
 await sdk[method](args);assert.equal(request.method,'tools/call');assert.deepEqual(request.params,{name:tools[method],arguments:args});
});
test('discovery shows only supported tools and input schema',async()=>{
 const sdk=mock(()=>({result:{tools:[{name:'private_tool'},{name:tools.searchKorea,description:'Merchant',outputSchema:extra}]}}));
 assert.equal(sdk.bookings,undefined);const shown=await sdk.listTools();assert.equal(shown.length,1);assert.deepEqual(Object.keys(shown[0]),['name','inputSchema']);
});
for(const key of ['itinerary','estimated_cost','cost_breakdown_krw','notes','open_in_app','source'])test('clean field '+key,async()=>clean({value:(await sample())[key]}));
test('no vendor or URL in serialized course',async()=>{const d=await sample();clean(d);assert.deepEqual(d.estimated_cost,cost);assert.equal(d.cost_breakdown_krw.food,0);assert.equal(d.itinerary[0].stops[0].travel_from_previous.minutes,8);assert.equal(d.itinerary[0].transfer.to,'B');assert.equal(d.itinerary[0].stay.name,'Inn');});
test('planner is optional; unknown/copy yields null',async()=>{const d=await sample();assert.equal(courseLink(d).href,ko);assert.equal(courseLink({...d}),null);assert.equal(courseLink(null),null);assert(Object.isFrozen(courseLink(d)));});
test('search result with no opt-in fields',async()=>{const s=await mock(()=>answer({matches:1,courses:[raw],...extra})).searchKorea();clean(s);assert.equal(courseLink(s.courses[0]).href,ko);assert.equal(s.courses[0].itinerary,undefined);});
test('frozen deeply',async()=>{const d=await sample();assert.throws(()=>d.itinerary[0].stops[0].name='X',TypeError);});
test('same ID, new data on next request',async()=>{let n=0;const api=mock(()=>answer({...raw,data_version:String(++n)}));assert.equal((await api.koreaDetail(course)).data_version,'1');assert.equal((await api.koreaDetail(course)).data_version,'2');});
test('summary only is not an empty schedule',async()=>{const d=await sample({...raw,itinerary:undefined});assert(d.summary_only);assert.equal(d.itinerary,undefined);});
test('unpriced item note preserved',async()=>assert.equal((await sample({...raw,cost_note:'Example. Not priced: golf fees.'})).unpriced,'Not priced: golf fees.'));
for(const override of [{course_id:'another'},{estimated_cost:null},{title:''},{itinerary:[{}]},{itinerary:[{day:1,stops:[{}]}]}])test('malformed '+JSON.stringify(override),async()=>assert.rejects(sample({...raw,...override}),{code:'RESPONSE'}));
for(const route of [undefined,'',jp,ko.replace('https:','http:'),ko.replace('board','other'),ko.replace('pl=','bad='),ko.replace('?','?lang=en&'),ko.replace('example',''),ko.replace('example','https%3A%2F%2Fexample.org')])test('omit unusable route: '+route,async()=>{const d=await sample({...raw,open_in_app:route});assert.equal(courseLink(d),null);assert.equal(d.title,raw.title);});
for(const [id,link,pass] of [['jp.demo',jp,true],['vn.demo',jp.replace('jp','sea'),true],['jp.wrong',jp,false],['cn.demo',jp,false]])test('country + preset '+id,async()=>{const d=await mock(()=>answer({...raw,course_id:id,open_in_app:link})).worldDetail({course_id:id});assert.equal(!!courseLink(d),pass);});

const guidePage='https://seoulshelf-tools.pages.dev/go/abcde234?lang=ko';
const withPage=(href=guidePage)=>({...raw,itinerary:[{...day,stops:[stop,{...stop,name:'Park',affiliate_booking_page:href}],stay:{...day.stay,affiliate_booking_page:href}}]});
test('Shelf guides go to the matched stop and hotel only',async()=>{
 const data=await sample(withPage());const links=bookingGuides(data);
 assert.deepEqual(links.map(l=>[l.day,l.stopIndex,l.kind,l.name]),[[1,1,'stop','Park'],[1,null,'stay','Inn']]);
 for(const l of links){assert.equal(l.app,'SeoulShelf');assert.equal(l.href,guidePage);assert.match(l.rel,/sponsored/);assert.match(l.disclosure,/수수료/);assert.equal(l.label,'예약 정보 확인하기');assert(Object.isFrozen(l));}
 assert(Object.isFrozen(links));clean(data);assert.doesNotMatch(JSON.stringify(links),/Merchant|example.org|official_url|affiliate_partners/);
});
test('cloned data and summary results never synthesize guides',async()=>{const d=await sample(withPage());assert.deepEqual(bookingGuides({...d}),[]);assert.deepEqual(bookingGuides(await sample({...raw,itinerary:undefined})),[]);});
test('international guides stay on TripShelf',async()=>{
 const href=guidePage.replace('seoulshelf-tools','tripshelf').replace('ko','en');const a={course_id:'th.example',lang:'en'};
 const d=await mock(()=>answer({...withPage(href),...a})).worldDetail(a);
 assert.equal(bookingGuides(d)[0].href,href);assert.equal(bookingGuides(d)[0].app,'TripShelf');assert.match(bookingGuides(d)[0].disclosure,/commission/);clean(d);
});
test('same hotel repeated on different days keeps each day',async()=>{const a=withPage();a.itinerary.push({...a.itinerary[0],day:2});const data=await sample(a);assert.deepEqual(bookingGuides(data).map(g=>g.day),[1,1,2,2]);});
for(const [i,url] of [null,'',false,guidePage+'#part',guidePage+'&lang=ko',guidePage.replace('ko','en'),guidePage.replace('https:','http:'),guidePage.replace('/go/','/'),guidePage.replace('abcde234','short'),guidePage.replace('abcde234','00000000'),guidePage.replace('seoulshelf-tools','tripshelf'),guidePage.replace('pages.dev','pages.dev.example.org'),guidePage+'\n',guidePage+'?extra=1','https://example.org/go/abcde234?lang=ko'].entries()) test('reject invalid guide '+i,async()=>{
 const d=await sample(withPage(url));assert.deepEqual(bookingGuides(d),[]);clean(d);assert.equal(d.itinerary[0].stops.length,2);
});
