const links=new WeakMap(),guideRows=new WeakMap();
export const bookingGuides=data=>guideRows.get(data)||[];
export const courseLink=course=>links.get(course)||null;
export function createShelf(){
  return Object.fromEntries(['searchKorea','searchWorld','koreaDetail','worldDetail'].map(method=>[method,async(args,{signal}={})=>{
    const r=await fetch('/course',{method:'POST',signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({method,args,planner:method.endsWith('Detail'),guides:method.endsWith('Detail')})});
    if(!r.ok) throw Object.assign(Error('Request failed'),{status:r.status});
    const {data,route,guides}=await r.json();if(guides)guideRows.set(data,guides);if(route) links.set(data,route);return data;
  }]));
}
