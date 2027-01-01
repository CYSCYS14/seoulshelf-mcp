import { createShelf, tools, courseLink } from '../index.mjs';
import assert from 'node:assert/strict';
const api = createShelf();
const available = (await api.listTools()).map(t => t.name);
for (const name of Object.values(tools)) assert(available.includes(name), name);
for (const [search,detail,place] of [[api.searchKorea,api.koreaDetail,'Busan'],[api.searchWorld,api.worldDetail,'Tokyo']]) {
  const {courses} = await search({place,limit:1,lang:'en'});
  assert(courses.length > 0);
  const args = {course_id:courses[0].course_id,lang:'en'};
  const data=await detail(args);
  assert.equal(data.course_id,args.course_id);
  assert.doesNotMatch(JSON.stringify(data),/https?:|affiliate|booking_page|sellers/i);
  assert(courseLink(data)?.href.endsWith('#board'));
  console.log(place, data.data_version, data.itinerary?.length ?? 'summary only', data.estimated_cost.total_krw);
}

console.log('Read checks passed. No share link created or merchant visited.');
