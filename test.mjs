import assert from 'assert';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import http from 'http';import {createRequire} from 'module';import crypto from 'crypto';
const rows=[];
const fake=http.createServer(async(q,res)=>{let b='';for await(const c of q)b+=c;const u=new URL(q.url,'http://x');let out;
 if(q.method==='POST'){out=[{id:rows.length+1,...JSON.parse(b)}];rows.push(out[0])}
 else if(q.method==='PATCH'){const r=rows.find(r=>'eq.'+r.id===u.searchParams.get('id'));r.data=JSON.parse(b).data;out=[r]}
 else out=rows;res.end(JSON.stringify(out))}).listen(3998);
Object.assign(process.env,{APP_PASSWORD:'p',SUPABASE_URL:'http://localhost:3998',SUPABASE_SECRET_KEY:'k',RESEND_API_KEY:''});
const srv=http.createServer(createRequire(import.meta.url)('./api/index.js')).listen(3999);
const token=crypto.createHmac('sha256','k').update('mcp:p').digest('hex').slice(0,40);
try{
const c=new Client({name:'test',version:'1'});await c.connect(new StreamableHTTPClientTransport(new URL('http://localhost:3999/mcp/'+token)));
const call=async(n,a={})=>{const r=await c.callTool({name:n,arguments:a});assert(!r.isError,r.content[0].text);return JSON.parse(r.content[0].text)};
const b=await call('create_brand',{name:'Mamaearth'});
const k=await call('create_campaign',{name:'Reels and Stories',brand_id:b.id,fee:40000,stage:'Deal confirmed'});
const ds=[];for(const[name,due]of[['Reel 1','2027-01-10'],['Reel 2','2027-01-15'],['Story 1','2027-01-18'],['Story 2','2027-01-18'],['Story 3','2027-01-18']])ds.push(await call('add_deliverable',{campaign_id:k.id,name,due}));
const s=await call('create_shoot',{name:'Mamaearth shoot',campaign_id:k.id,date:'2027-01-07'});
await call('schedule_meeting',{title:'Brand manager meeting',brand_id:b.id,date:'2027-01-05'});
const m=await call('create_personalised_email_draft',{brand_id:b.id,subject:'Confirmation',body:'Hi'});
await call('create_personalised_email_draft',{brand_id:b.id,subject:'Follow-up',body:'Hi'});
const api=async(path,body)=>(await fetch('http://localhost:3999'+path,{method:body?'POST':'GET',headers:{authorization:'Basic '+btoa('creator:p'),'content-type':'application/json'},body:body&&JSON.stringify(body)})).json();
for(const[type,id,data]of[['deliverable',ds[0].id,{due:'2027-01-11',done:'yes'}],['shoot',s.id,{date:'2027-01-08'}],['email',m.id,{subject:'Edited',to:'a@example.com'}]])assert(!(await api('/api/save',{type,id,data})).error);
assert.equal((await api('/api/send',{id:m.id})).sent,false);
const all=await api('/api/all');
assert.equal(all.data.deliverable.length,5);assert.equal(all.data.deliverable[0].due,'2027-01-11');assert.equal(all.data.shoot[0].date,'2027-01-08');assert.equal(all.data.email[0].subject,'Edited');assert.equal(all.data.email[0].status,'draft');assert.equal(all.summary.pending,40000);
assert.equal((await fetch('http://localhost:3999/api/all')).status,401);
console.log('PASS: Mamaearth scenario, edits, database writes (simulated Supabase), demo-mode email, login');
}finally{srv.close();fake.close();srv.closeAllConnections();fake.closeAllConnections()}
