import * as V from './viewer.js';
import * as X from './export.js';
const $=s=>document.querySelector(s);
const api=async(p,body)=>{const r=await fetch('/api/'+p,body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||(r.status===404||r.status===405?'Esta página não está a ser servida pelo servidor Forja 3D. Corre iniciar.bat e abre http://localhost:3030 (não abras o index.html diretamente nem uses Live Server).':'Erro '+r.status));e.status=r.status;throw e}return j};
let status={},spec=null;
const setStatus=(t,err)=>{const s=$('#status');s.textContent=t;s.className=err?'err':''};
V.init($('#cv'));
if(location.protocol==='file:')setStatus('Abriste o index.html diretamente. Corre iniciar.bat e abre http://localhost:3030.',true);

/* estado da ligação */
const pill=(el,on,txt)=>{el.className='pill '+(on?'on':'off');el.textContent=txt};
let STATIC=location.protocol==='file:'||/github\.io$/i.test(location.hostname);
async function refresh(){
  if(!STATIC)try{status=await api('status')}catch{STATIC=true}
  if(STATIC)status={static:true};
  pill($('#pAI'),status.ai||status.static,status.static?'IA: chave no browser':status.ai?'IA pronta':'IA sem chave');
  pill($('#pTex'),true,status.google?'Texturas Google':'Texturas Poly Haven');
  pill($('#pRb'),status.studio,status.studio?'Studio ligado':'Studio desligado');
  $('#live').className='live'+(status.studio?' on':'');$('#liveTxt').textContent=status.static?'Indisponível no GitHub Pages. Usa Codespaces ou o servidor local.':status.studio?'Plugin ligado. Já podes enviar modelos.':'À espera do plugin…';
}
const timer=setInterval(()=>STATIC?clearInterval(timer):refresh(),2000);refresh();

/* pergunta inicial */
$('#ask').showModal();
$('#yes').onclick=()=>{$('#ask').close();$('#setup').showModal()};
$('#no').onclick=()=>$('#ask').close();
$('#closeSetup').onclick=()=>$('#setup').close();


const SYS=`És um modelador 3D profissional para jogos (Roblox, Unity, Godot). Converte o pedido num modelo feito de primitivas. Responde APENAS com JSON válido, sem texto à volta:
{"name":string,"parts":[{"name":string,"type":"box|cylinder|sphere|cone|torus","pos":[x,y,z],"size":[...],"rot":[rx,ry,rz em graus],"material":"wood|metal|gold|stone|brick|grass|fabric|plastic|glass","color":"#rrggbb"}]}
Unidades: 1 = cerca de 1 metro. Y é para cima. A base do objeto assenta em y=0. size: box [largura,altura,profundidade]; cylinder [raioTopo,raioBase,altura]; sphere [raio]; cone [raio,altura]; torus [raioGrande,raioTubo] (anel no plano XY).
Usa 20 a 70 peças. Dá detalhe real: bordas, pormenores, simetria, proporções credíveis, cores coerentes e o material certo em cada peça.`;
// Modo GitHub Pages: sem servidor, a chave fica só neste browser (localStorage). Nunca a coloques no código.
function askKey(){return new Promise((ok,no)=>{const d=$('#key');let done=false;d.showModal();
  $('#keyOk').onclick=()=>{const v=$('#keyIn').value.trim();if(!v)return;done=true;d.close();ok(v)};
  $('#keyNo').onclick=()=>d.close();
  d.addEventListener('close',()=>{if(!done)no(new Error('Sem chave da Anthropic.'))},{once:true})})}
async function direct(prompt){
  let key=localStorage.getItem('forja.key');
  if(!key){key=await askKey();localStorage.setItem('forja.key',key)}
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':key,'anthropic-version':'2023-06-01','content-type':'application/json','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-5-5',max_tokens:8000,system:SYS,messages:[{role:'user',content:prompt.slice(0,1000)}]})});
  const j=await r.json();
  if(!r.ok){if(r.status===401)localStorage.removeItem('forja.key');throw new Error(j.error?.message||'Erro da API '+r.status)}
  const t=j.content.map(c=>c.text||'').join('');return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));
}
/* geração */
const HK='forja.hist';const hist=()=>JSON.parse(localStorage.getItem(HK)||'[]');
function drawHist(){const ul=$('#hist');ul.innerHTML='';hist().forEach(h=>{const li=document.createElement('li'),b=document.createElement('button');b.textContent=h.spec.name||'Modelo';b.onclick=()=>show(h.spec);li.append(b);ul.append(li)})}
function show(s){spec=s;const k=V.build(s);setStatus(`${s.name||'Modelo'}: ${k} peças.`)}
async function generate(){
  const prompt=$('#prompt').value.trim();if(!prompt)return setStatus('Escreve o que queres criar.',true);
  $('#gen').disabled=true;setStatus('A IA está a modelar…');
  try{let s;try{s=STATIC?await direct(prompt):await api('generate',{prompt})}catch(e){if(!STATIC&&(e.status===404||e.status===405||e instanceof TypeError)){STATIC=true;s=await direct(prompt)}else throw e}show(s);localStorage.setItem(HK,JSON.stringify([{spec:s},...hist()].slice(0,12)));drawHist()}
  catch(e){setStatus(e.message,true)}
  $('#gen').disabled=false;
}
$('#gen').onclick=generate;
['espada medieval','cadeira de madeira','casa de tijolo','candeeiro de rua','foguetão','castelo'].forEach(t=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{$('#prompt').value=t;generate()};$('#chips').append(b)});
drawHist();

/* ferramentas e exportação */
const need=()=>spec||(setStatus('Cria um modelo primeiro.',true),null);
const name=()=>V.getModel().name||'modelo';
$('#tPhoto').onclick=e=>{if(STATIC)return setStatus('Texturas reais precisam do servidor local. Aqui uso texturas procedurais.',true);V.opts.photo=!V.opts.photo;e.target.classList.toggle('active',V.opts.photo);if(spec)V.build(spec)};
$('#tWire').onclick=e=>{V.setWire(!V.opts.wire);e.target.classList.toggle('active',V.opts.wire)};
$('#tSpin').onclick=e=>{const on=!e.target.classList.contains('active');V.spin(on);e.target.classList.toggle('active',on)};
$('#tShot').onclick=()=>X.save(name()+'.png',V.shot());
$('#bGlb').onclick=()=>need()&&X.glb(V.getModel(),name());
$('#bStl').onclick=()=>need()&&X.stl(V.getModel(),name());
$('#bJson').onclick=()=>need()&&X.json(spec,name());
$('#bRb').onclick=async()=>{
  if(!need())return;
  if(status.static){setStatus('A ligação ao Studio precisa do servidor local (Codespaces ou iniciar.bat).',true);return}
  if(!status.studio){$('#setup').showModal();return}
  try{await api('roblox/push',{spec});setStatus('Enviado. Já deve aparecer no Studio.')}catch(e){setStatus(e.message,true)}
};

/* modelo inicial */
show({name:'Mesa',parts:[{type:'box',pos:[0,1,0],size:[2.4,.12,1.3],material:'wood',color:'#8a5a2b'},...[[-1,-.5],[1,-.5],[-1,.5],[1,.5]].map(([x,z])=>({type:'box',pos:[x*.95,.5,z*.95],size:[.14,1,.14],material:'wood',color:'#6e4520'}))]});
