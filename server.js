// Forja 3D – servidor local (sem dependências). Node 18+
const http=require('http'),fs=require('fs'),path=require('path');
const ENV=path.join(__dirname,'.env');
if(fs.existsSync(ENV))fs.readFileSync(ENV,'utf8').split(/\r?\n/).forEach(l=>{const m=l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);if(m&&!process.env[m[1]])process.env[m[1]]=m[2].replace(/^["']|["']$/g,'')});
const E=process.env,PORT=+E.PORT||3030,MODEL=E.CLAUDE_MODEL||'claude-sonnet-5-5';
const PUB=__dirname,WEB=new Set(['index.html','style.css','app.js','viewer.js','export.js','generator.js']),CACHE=path.join(__dirname,'cache');fs.mkdirSync(CACHE,{recursive:true});
let queue=[],seen=0;
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const SYS=`És um modelador 3D profissional de props para jogos (Roblox, Unity, Godot). Converte o pedido num modelo detalhado. Responde APENAS com JSON válido, sem texto à volta:
{"name":string,"parts":[{"name":string,"type":"...","pos":[x,y,z],"size":[...],"pts":[...],"rot":[rx,ry,rz em graus],"material":"wood|metal|gold|stone|brick|grass|fabric|plastic|glass","color":"#rrggbb"}]}
Tipos e size: rbox [largura,altura,profundidade,raioBisel] (caixa com bordas arredondadas, usa em vez de box); box [l,a,p]; sphere [raio]; cylinder [raioTopo,raioBase,altura]; cone [raio,altura]; torus [raioGrande,raioTubo]; capsule [raio,comprimento];
lathe: size [1] e pts=[[raio,y],...] perfil revolucionado à volta do eixo Y (usa para vasos, garrafas, colunas, copos, pés, cabos, cúpulas; começa em y=0 e acaba perto de raio 0 para fechar; 10 a 20 pontos);
extrude: size [profundidade,bisel] e pts=[[x,y],...] contorno 2D no plano XY (usa para lâminas, escudos, asas, letras, painéis com forma; 6 a 20 pontos);
tube: size [raio] e pts=[[x,y,z],...] caminho suave (usa para cabos, tubos, braços curvos, argolas).
Unidades: 1 = cerca de 1 metro. Y é para cima. A base do objeto assenta em y=0.
Qualidade profissional: 40 a 120 peças; silhueta credível e proporções reais; todos os cantos com bisel (rbox, nunca caixas afiadas); pormenores secundários (parafusos, rebites, molduras, juntas, costuras, gravações em relevo); simetria; variação subtil de cor e material entre peças; cores realistas e harmoniosas; material certo em cada peça.`;
const send=(res,code,obj,type='application/json')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store'});res.end(type==='application/json'?JSON.stringify(obj):obj)};
const body=req=>new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch{r({})}})});
const CAT={wood:'wood',metal:'metal',stone:'rock',brick:'brick',grass:'ground',fabric:'fabric'};
async function texture(name){
  const f=path.join(CACHE,name+'.jpg');if(fs.existsSync(f))return fs.readFileSync(f);
  let url;
  if(E.GOOGLE_API_KEY&&E.GOOGLE_CX)try{
    const r=await(await fetch(`https://www.googleapis.com/customsearch/v1?key=${E.GOOGLE_API_KEY}&cx=${E.GOOGLE_CX}&searchType=image&num=3&imgSize=medium&q=${encodeURIComponent('seamless '+name+' texture')}`)).json();
    url=r.items?.[0]?.link;
  }catch{}
  if(!url&&CAT[name])try{ // alternativa gratuita CC0 (Poly Haven)
    const l=await(await fetch('https://api.polyhaven.com/assets?t=textures&c='+CAT[name])).json(),ids=Object.keys(l);
    const fl=await(await fetch('https://api.polyhaven.com/files/'+ids[Math.random()*ids.length|0])).json();
    url=fl.Diffuse['1k'].jpg.url;
  }catch{}
  if(!url)throw new Error('sem textura');
  const img=Buffer.from(await(await fetch(url)).arrayBuffer());fs.writeFileSync(f,img);return img;
}
http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://x'),p=u.pathname;
  try{
    if(p==='/api/status')return send(res,200,{ai:!!E.ANTHROPIC_API_KEY,google:!!(E.GOOGLE_API_KEY&&E.GOOGLE_CX),studio:Date.now()-seen<5000,queued:queue.length});
    if(p==='/api/generate'&&req.method==='POST'){
      if(!E.ANTHROPIC_API_KEY)return send(res,400,{error:'Falta ANTHROPIC_API_KEY no ficheiro .env'});
      const {prompt}=await body(req);if(!prompt)return send(res,400,{error:'Escreve um pedido.'});
      const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':E.ANTHROPIC_API_KEY,'anthropic-version':'2023-06-01','content-type':'application/json'},body:JSON.stringify({model:MODEL,max_tokens:8000,system:SYS,messages:[{role:'user',content:String(prompt).slice(0,1000)}]})});
      const j=await r.json();if(!r.ok)return send(res,502,{error:j.error?.message||'Erro da API'});
      const t=j.content.map(c=>c.text||'').join('');
      return send(res,200,JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)));
    }
    if(p==='/api/roblox/push'&&req.method==='POST'){const {spec}=await body(req);if(!spec?.parts)return send(res,400,{error:'Modelo inválido'});queue.push(spec);return send(res,200,{ok:true,queued:queue.length})}
    if(p==='/api/roblox/poll'){seen=Date.now();return send(res,200,queue.shift()||{})}
    if(p==='/api/texture'){const n=(u.searchParams.get('q')||'').replace(/\W/g,'').slice(0,20);try{const b=await texture(n);res.writeHead(200,{'Content-Type':'image/jpeg','Cache-Control':'max-age=86400'});return res.end(b)}catch{return send(res,404,{error:'sem textura'})}}
    const name=p==='/'?'index.html':p.slice(1);const f=path.join(PUB,name);
    if(!WEB.has(name)||!fs.existsSync(f))return send(res,404,'Não encontrado','text/plain');
    res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
  }catch(e){send(res,500,{error:String(e.message||e)})}
}).listen(PORT,()=>console.log(`\nForja 3D a correr em http://localhost:${PORT}\nIA: ${E.ANTHROPIC_API_KEY?'pronta':'FALTA ANTHROPIC_API_KEY (.env)'}\n`));
