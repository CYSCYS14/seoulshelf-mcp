// Local same-origin sample; add your own access and rate controls in production.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createShelf,courseLink,bookingGuides} from '../index.mjs';
const api=createShelf();
const port=Number(process.env.PORT||4174);
const host='127.0.0.1';
const html=await readFile(new URL('index.html',import.meta.url),'utf8');
const adapter=await readFile(new URL('adapter.mjs',import.meta.url),'utf8');
const allowed=new Set(['searchKorea','searchWorld','koreaDetail','worldDetail']);
createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Content-Type-Options','nosniff');
  function send(code,obj,type='application/json'){
    res.writeHead(code,{'Content-Type':type+'; charset=utf-8'});
    res.end(typeof obj==='string'?obj:JSON.stringify(obj));
  }
  if(req.headers.host!==host+':'+port) return send(403,{});
  if(req.url==='/' && req.method==='GET') return send(200,html.replace('../index.mjs','./adapter.mjs'),'text/html');
  if(req.url==='/adapter.mjs' && req.method==='GET') return send(200,adapter,'text/javascript');
  if(req.url!=='/course' || req.method!=='POST') return send(404,{});
  if(req.headers['content-type']!=='application/json' || (req.headers.origin && req.headers.origin!=='http://'+req.headers.host)) return send(403,{});
  try {
    let buf='';req.setEncoding('utf8');
    for await(const part of req){buf+=part;if(buf.length>4096) return send(413,{});}
    const {method,args,planner,guides}=JSON.parse(buf);
    if(!allowed.has(method)) return send(400,{});
    const data=await api[method](args);
    const route=planner===true && courseLink(data);
    const actions=guides===true && method.endsWith('Detail') ? bookingGuides(data) : [];
    return send(200,{data,...(route?{route}:{}),...(actions.length?{guides:actions}:{})});
  } catch(e){send(e.status===429?429:e.code==='INPUT'||e instanceof SyntaxError?400:502,{error:'Request failed'});}
}).listen(port,host,()=>console.log('http://'+host+':'+port+'/'));
