import {createShelf,courseLink,bookingGuides} from '../index.mjs';
const sdk=createShelf();
// Keep navigation separate from model context.
export async function travelCard(course_id, area='kr', {planner=false,guides=true,lang='ko'}={}) {
  if(!['kr','world'].includes(area)) throw new TypeError('Expected kr or world');
  const data=await (area==='kr'?sdk.koreaDetail:sdk.worldDetail)({course_id,lang});
  const route=planner && courseLink(data);
  const items=guides ? bookingGuides(data) : [];
  return Object.freeze({data,...(route?{action:route}:{}),...(items.length?{guides:items}:{})});
}
