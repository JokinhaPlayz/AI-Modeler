import * as V from './viewer.js?v=7';
import * as X from './export.js?v=7';
import * as G from './generator.js?v=7';
const $=s=>document.querySelector(s);
const api=async(p,body)=>{
  const r=await fetch('/api/'+p,body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const j=await r.json().catch(()=>null);
  if(!r.ok||!j){const e=new Error(j?.error||('Sem servidor local ('+p+': HTTP '+r.status+')'));e.noServer=!j?.error;throw e}
  return j};
let status={},spec=null,STATIC=location.protocol==='file:'||/github\.io$/i.test(location.hostname);
const setStatus=(t,err)=>{const s=$('#status');s.textContent=t;s.className=err?'err':''};
V.init($('#cv'));
if(location.protocol==='file:')setStatus('Abriste o index.html diretamente. Usa o endereço do GitHub Pages ou corre iniciar.bat e abre http://localhost:3030.',true);

/* estado */
const pill=(el,on,txt)=>{el.className='pill '+(on?'on':'off');el.textContent=txt};
async function refresh(){
  if(!STATIC)try{status=await api('status')}catch{STATIC=true}
  if(STATIC)status={static:true};
  pill($('#pAI'),true,status.ai?'IA Claude':'Gerador integrado');
  pill($('#pTex'),true,status.static?'Texturas procedurais':status.google?'Texturas Google':'Texturas Poly Haven');
  pill($('#pRb'),status.studio,status.studio?'Studio ligado':'Studio desligado');
  $('#live').className='live'+(status.studio?' on':'');
  $('#liveTxt').textContent=status.static?'Indisponível no GitHub Pages. Usa o servidor local (iniciar.bat).':status.studio?'Plugin ligado. Já podes enviar modelos.':'À espera do plugin…';
}
const timer=setInterval(()=>STATIC?clearInterval(timer):refresh(),2000);refresh();

/* diálogos */
$('#ask').showModal();
$('#yes').onclick=()=>{$('#ask').close();$('#setup').showModal()};
$('#no').onclick=()=>$('#ask').close();
$('#closeSetup').onclick=()=>$('#setup').close();
$('#keyBtn').onclick=()=>$('#key').showModal();
$('#keyNo').onclick=()=>$('#key').close();
$('#keyOk').onclick=()=>{const v=$('#keyIn').value.trim();if(v)localStorage.setItem('forja.key',v);$('#key').close();setStatus(v?'Chave guardada neste browser. Pedidos sem objeto conhecido usam o Claude.':'')};

/* geração: 1) servidor com chave 2) chave no browser 3) gerador integrado 4) IA gratuita */
async function claude(prompt){
  const key=localStorage.getItem('forja.key');
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'x-api-key':key,'anthropic-version':'2023-06-01','content-type':'application/json','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-sonnet-5-5',max_tokens:8000,system:G.SYS,messages:[{role:'user',content:prompt.slice(0,1000)}]})});
  const j=await r.json();if(!r.ok){if(r.status===401)localStorage.removeItem('forja.key');throw new Error('Anthropic HTTP '+r.status)}
  const t=j.content.map(c=>c.text||'').join('');return JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));
}
async function free(prompt){
  const c=new AbortController(),to=setTimeout(()=>c.abort(),25000);
  try{
    const r=await fetch('https://text.pollinations.ai/openai',{method:'POST',headers:{'Content-Type':'application/json'},signal:c.signal,body:JSON.stringify({model:'openai',messages:[{role:'system',content:G.SYS},{role:'user',content:prompt.slice(0,500)}]})});
    if(!r.ok)throw 0;const t=(await r.json()).choices[0].message.content;
    const s=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));if(!Array.isArray(s.parts)||!s.parts.length)throw 0;return s;
  }finally{clearTimeout(to)}
}
async function make(prompt){
  if(status.ai)try{return{s:await api('generate',{prompt}),how:'Claude'}}catch{}
  if(localStorage.getItem('forja.key'))try{return{s:await claude(prompt),how:'Claude'}}catch{}
  const b=G.build(prompt);if(b)return{s:b,how:'gerador integrado'};
  try{return{s:await free(prompt),how:'IA gratuita'}}catch{}
  throw new Error('Não conheço esse objeto. Experimenta: '+G.names.join(', ')+'. Podes juntar material, cor e tamanho (ex.: "mesa grande de pedra azul").');
}
const HK='forja.hist';const hist=()=>{try{return JSON.parse(localStorage.getItem(HK)||'[]')}catch{return[]}};
function drawHist(){const ul=$('#hist');ul.innerHTML='';hist().forEach(h=>{const li=document.createElement('li'),b=document.createElement('button');b.textContent=h.spec.name||'Modelo';b.onclick=()=>show(h.spec);li.append(b);ul.append(li)})}
function show(s,how){spec=s;const k=V.build(s);setStatus(`${s.name||'Modelo'}: ${k} peças${how?' · '+how:''}.`)}
async function generate(){
  const prompt=$('#prompt').value.trim();if(!prompt)return setStatus('Escreve o que queres criar.',true);
  $('#gen').disabled=true;setStatus('A criar…');
  try{const {s,how}=await make(prompt);show(s,how);try{localStorage.setItem(HK,JSON.stringify([{spec:s},...hist()].slice(0,12)))}catch{}drawHist()}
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
  if(status.static){setStatus('A ligação ao Studio precisa do servidor local (iniciar.bat).',true);return}
  if(!status.studio){$('#setup').showModal();return}
  try{await api('roblox/push',{spec});setStatus('Enviado. Já deve aparecer no Studio.')}catch(e){setStatus(e.message,true)}
};
show(G.build('mesa'));setTimeout(()=>setStatus('Versão 7 · escreve um objeto e carrega em Criar modelo (sem chave).'),400);
