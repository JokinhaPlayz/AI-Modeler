import * as V from './viewer.js';
import * as X from './export.js';
const $=s=>document.querySelector(s);
const api=async(p,body)=>{const r=await fetch('/api/'+p,body&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Erro '+r.status);return j};
let status={},spec=null;
const setStatus=(t,err)=>{const s=$('#status');s.textContent=t;s.className=err?'err':''};
V.init($('#cv'));

/* estado da ligação */
const pill=(el,on,txt)=>{el.className='pill '+(on?'on':'off');el.textContent=txt};
async function refresh(){
  try{status=await api('status')}catch{status={}}
  pill($('#pAI'),status.ai,status.ai?'IA pronta':'IA sem chave');
  pill($('#pTex'),true,status.google?'Texturas Google':'Texturas Poly Haven');
  pill($('#pRb'),status.studio,status.studio?'Studio ligado':'Studio desligado');
  $('#live').className='live'+(status.studio?' on':'');$('#liveTxt').textContent=status.studio?'Plugin ligado. Já podes enviar modelos.':'À espera do plugin…';
}
setInterval(refresh,2000);refresh();

/* pergunta inicial */
$('#ask').showModal();
$('#yes').onclick=()=>{$('#ask').close();$('#setup').showModal()};
$('#no').onclick=()=>$('#ask').close();
$('#closeSetup').onclick=()=>$('#setup').close();

/* geração */
const HK='forja.hist';const hist=()=>JSON.parse(localStorage.getItem(HK)||'[]');
function drawHist(){const ul=$('#hist');ul.innerHTML='';hist().forEach(h=>{const li=document.createElement('li'),b=document.createElement('button');b.textContent=h.spec.name||'Modelo';b.onclick=()=>show(h.spec);li.append(b);ul.append(li)})}
function show(s){spec=s;const k=V.build(s);setStatus(`${s.name||'Modelo'}: ${k} peças.`)}
async function generate(){
  const prompt=$('#prompt').value.trim();if(!prompt)return setStatus('Escreve o que queres criar.',true);
  $('#gen').disabled=true;setStatus('A IA está a modelar…');
  try{const s=await api('generate',{prompt});show(s);localStorage.setItem(HK,JSON.stringify([{spec:s},...hist()].slice(0,12)));drawHist()}
  catch(e){setStatus(e.message,true)}
  $('#gen').disabled=false;
}
$('#gen').onclick=generate;
['espada medieval','cadeira de madeira','casa de tijolo','candeeiro de rua','foguetão','castelo'].forEach(t=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{$('#prompt').value=t;generate()};$('#chips').append(b)});
drawHist();

/* ferramentas e exportação */
const need=()=>spec||(setStatus('Cria um modelo primeiro.',true),null);
const name=()=>V.getModel().name||'modelo';
$('#tPhoto').onclick=e=>{V.opts.photo=!V.opts.photo;e.target.classList.toggle('active',V.opts.photo);if(spec)V.build(spec)};
$('#tWire').onclick=e=>{V.setWire(!V.opts.wire);e.target.classList.toggle('active',V.opts.wire)};
$('#tSpin').onclick=e=>{const on=!e.target.classList.contains('active');V.spin(on);e.target.classList.toggle('active',on)};
$('#tShot').onclick=()=>X.save(name()+'.png',V.shot());
$('#bGlb').onclick=()=>need()&&X.glb(V.getModel(),name());
$('#bStl').onclick=()=>need()&&X.stl(V.getModel(),name());
$('#bJson').onclick=()=>need()&&X.json(spec,name());
$('#bRb').onclick=async()=>{
  if(!need())return;
  if(!status.studio){$('#setup').showModal();return}
  try{await api('roblox/push',{spec});setStatus('Enviado. Já deve aparecer no Studio.')}catch(e){setStatus(e.message,true)}
};

/* modelo inicial */
show({name:'Mesa',parts:[{type:'box',pos:[0,1,0],size:[2.4,.12,1.3],material:'wood',color:'#8a5a2b'},...[[-1,-.5],[1,-.5],[-1,.5],[1,.5]].map(([x,z])=>({type:'box',pos:[x*.95,.5,z*.95],size:[.14,1,.14],material:'wood',color:'#6e4520'}))]});
