const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const files={'/':'index.html','/widget':'index.html','/styles.css':'styles.css','/app.js':'app.js','/art.js':'art.js','/catalog.json':'catalog.json'};
const {file:catalog,refresh}=require('./catalog.cjs');
let updating;
async function update(){
 if(fs.existsSync(catalog)&&Date.now()-fs.statSync(catalog).mtimeMs<=86400000)return;
 if(!updating)updating=refresh().catch(e=>console.warn('Catalog refresh failed:',e.message)).finally(()=>{updating=null});
 return updating;
}
const sync=require('./sync.cjs')({vault:require('./vault.cjs')(),
 fetchLevels:require('./tracker.cjs').levels,
 fetchCounts:async(app,user)=>{
  if(!fs.existsSync(catalog))await update();
  const {goals,materialsById={}}=JSON.parse(fs.readFileSync(catalog,'utf8'));
  return require('./tracker.cjs')(app,user,[...goals,{parts:Object.entries(materialsById).map(([id,name])=>({id,name}))}])
 }});
files['/connect']='connect.html';
files['/workshop.js']='workshop.js';
http.createServer(async(req,res)=>{
 if(req.url==='/stash'||req.url==='/sync-state'){
  res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');
  const reply=(message,status=200)=>{res.statusCode=status;res.end(JSON.stringify({message}))};
  if(req.headers.host!=='127.0.0.1:8793'||req.headers['sec-fetch-site']!=='same-origin')return reply('Open the local app.',403);
  if(req.method==='GET')return res.end(JSON.stringify(req.url==='/stash'?sync.snapshot():sync.state()));
  if(req.url!=='/stash')return reply('Read only.',405);
  if(req.method!=='POST'||req.headers.origin!=='http://127.0.0.1:8793'||req.headers['content-type']!=='application/json')return reply('Use the local import page.',403);
  try{
   let body='';
   for await(const part of req){body+=part;if(body.length>3000)return reply('Invalid input.',400)}
   const result=await sync.run(JSON.parse(body));return reply(result.message,result.status)
  }catch{return reply('Invalid request.',400)}
 }
 const file=files[req.url.split('?')[0]];
 if(file==='catalog.json'&&req.headers.host==='127.0.0.1:8793'&&!fs.existsSync(catalog))await update();
 if(file==='connect.html'){res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'")}
 if(typeof file!=='string'||req.method!=='GET'||req.headers.host!=='127.0.0.1:8793'||!fs.existsSync(path.join(__dirname,file))){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':({html:'text/html',css:'text/css',js:'text/javascript',json:'application/json'})[file.split('.').pop()]+'; charset=utf-8','Cache-Control':'no-store'});
 fs.createReadStream(path.join(__dirname,file)).pipe(res)
}).listen(8793,'127.0.0.1',()=>{
 console.log('RAIDER EDGE http://127.0.0.1:8793/widget');
 update();setInterval(update,3600000).unref();sync.start()
});
