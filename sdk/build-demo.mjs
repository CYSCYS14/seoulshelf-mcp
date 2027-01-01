import {readFileSync,writeFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const text=read('examples/index.html').replace("import { createShelf, courseLink, bookingGuides } from '../index.mjs';",()=>read('inputs.mjs')+'\n'+read('index.mjs').replace("import { inputs } from './inputs.mjs';",''));
writeFileSync(new URL('demo.html',import.meta.url),text);
