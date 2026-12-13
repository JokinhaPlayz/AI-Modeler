// Gerador integrado: cria modelos a partir de texto, sem chave e sem rede.
export const SYS=`És um modelador 3D profissional para jogos (Roblox, Unity, Godot). Converte o pedido num modelo feito de primitivas. Responde APENAS com JSON válido, sem texto à volta:
{"name":string,"parts":[{"name":string,"type":"box|cylinder|sphere|cone|torus","pos":[x,y,z],"size":[...],"rot":[rx,ry,rz em graus],"material":"wood|metal|gold|stone|brick|grass|fabric|plastic|glass","color":"#rrggbb"}]}
Unidades: 1 = cerca de 1 metro. Y é para cima. A base do objeto assenta em y=0. size: box [largura,altura,profundidade]; cylinder [raioTopo,raioBase,altura]; sphere [raio]; cone [raio,altura]; torus [raioGrande,raioTubo] (anel no plano XY).
Usa 20 a 70 peças. Dá detalhe real: bordas, pormenores, simetria, proporções credíveis, cores coerentes e o material certo em cada peça.`;

const P=(type,pos,size,material,color,rot)=>({type,pos,size,material,color,rot:rot||[0,0,0]});
const box=(p,s,m,c,r)=>P('box',p,s,m,c,r), cyl=(p,s,m,c,r)=>P('cylinder',p,s,m,c,r), sph=(p,r,m,c)=>P('sphere',p,[r],m,c),
      cone=(p,s,m,c,r)=>P('cone',p,s,m,c,r), tor=(p,s,m,c,r)=>P('torus',p,s,m,c,r);
const W=o=>o.mat||'wood', C=(o,d)=>o.col||d;
const tower=(x,z,r,h,o)=>[cyl([x,h/2,z],[r,r*1.05,h],o.mat||'stone',C(o,'#8d8d86')),cone([x,h+r*.9,z],[r*1.3,r*1.8],'brick','#8b2e2e'),
  box([x,h*.7,z+r*.98],[.3,.5,.08],'glass','#223'),box([x,h*.35,z+r*1.02],[.3,.5,.08],'glass','#223')];

const OBJ={
 mesa:{n:'Mesa',k:['mesa','secretaria','bancada'],f:o=>[box([0,1,0],[2.4,.12,1.3],W(o),C(o,'#8a5a2b')),...[[-1,-.5],[1,-.5],[-1,.5],[1,.5]].map(([x,z])=>box([x*.95,.47,z*.95],[.14,.94,.14],W(o),C(o,'#6e4520')))]},
 cadeira:{n:'Cadeira',k:['cadeira','banco','assento'],f:o=>[box([0,.55,0],[.6,.08,.6],W(o),C(o,'#8a5a2b')),box([0,1.05,-.27],[.6,.9,.07],W(o),C(o,'#7a4d22')),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>box([x*.26,.26,z*.26],[.07,.52,.07],W(o),C(o,'#6e4520')))]},
 cama:{n:'Cama',k:['cama'],f:o=>[box([0,.3,0],[1.6,.3,2.1],W(o),C(o,'#8a5a2b')),box([0,.55,0],[1.5,.22,2],'fabric','#e8e8f0'),box([0,.72,-.75],[.9,.14,.4],'fabric','#ffffff'),box([0,.68,.35],[1.52,.05,1.2],'fabric',o.col||'#3b5ea8'),box([0,.8,-1.08],[1.7,1,.08],W(o),'#6e4520'),box([0,.35,1.04],[1.7,.5,.08],W(o),'#6e4520')]},
 casa:{n:'Casa',k:['casa','moradia','cabana','chale'],f:o=>[box([0,1.25,0],[4,2.5,4],o.mat||'brick',C(o,'#b5654a')),box([-1.15,3.2,0],[2.7,.2,4.5],'wood','#5a3a22',[0,0,32]),box([1.15,3.2,0],[2.7,.2,4.5],'wood','#5a3a22',[0,0,-32]),box([0,.9,2.02],[.9,1.8,.08],'wood','#4a2c17'),sph([.3,.9,2.1],.04,'gold'),box([-1.2,1.5,2.02],[.8,.8,.06],'glass','#bfe6ff'),box([1.2,1.5,2.02],[.8,.8,.06],'glass','#bfe6ff'),box([1.3,3.7,-1],[.5,1.3,.5],'brick','#8a4a38'),box([0,.08,2.6],[1.4,.16,1],'stone','#999')]},
 torre:{n:'Torre',k:['torre'],f:o=>[...tower(0,0,1,5,o),box([0,.8,1.02],[.7,1.6,.08],'wood','#4a2c17')]},
 castelo:{n:'Castelo',k:['castelo','fortaleza','forte'],f:o=>{const m=o.mat||'stone',c=C(o,'#8d8d86');return[...[[-4,-4],[4,-4],[-4,4],[4,4]].flatMap(([x,z])=>tower(x,z,1.2,5.5,o)),box([0,1.75,4],[8,3.5,.6],m,c),box([0,1.75,-4],[8,3.5,.6],m,c),box([4,1.75,0],[.6,3.5,8],m,c),box([-4,1.75,0],[.6,3.5,8],m,c),box([0,3,0],[3,6,3],m,c),cone([0,7,0],[2.4,2.4],'brick','#8b2e2e'),box([0,1.2,4.35],[1.6,2.4,.1],'wood','#4a2c17'),cyl([0,9,0],[.04,.04,2],'metal','#555'),box([.45,9.6,0],[.9,.5,.04],'fabric','#b02a2a')]}},
 arvore:{n:'Árvore',k:['arvore','carvalho'],f:o=>[cyl([0,1.2,0],[.3,.42,2.4],'wood','#5b3a1e'),sph([0,3.3,0],1.5,'grass',C(o,'#3f8a2c')),sph([.9,2.8,.3],1,'grass','#4b9a35'),sph([-.8,2.9,-.4],1.1,'grass','#36792a'),sph([.1,4.1,.2],.9,'grass','#4b9a35')]},
 pinheiro:{n:'Pinheiro',k:['pinheiro','pinus','abeto'],f:o=>[cyl([0,.6,0],[.22,.3,1.2],'wood','#5b3a1e'),...[0,1,2,3].map(i=>cone([0,1.7+i*.9,0],[1.6-i*.33,1.5],'grass',C(o,'#2f6b34')))]},
 espada:{n:'Espada',k:['espada','sabre','lamina'],f:o=>[box([0,1.5,0],[.14,1.8,.03],o.mat||'metal',C(o,'#b9bfc7')),box([0,2.45,0],[.1,.1,.03],o.mat||'metal',C(o,'#b9bfc7'),[0,0,45]),box([0,1.5,.02],[.03,1.6,.01],'metal','#e6eaee'),box([0,.58,0],[.7,.1,.12],'gold','#d4a21f'),cyl([0,.3,0],[.04,.04,.5],'fabric','#4a2c17'),sph([0,.03,0],.08,'gold','#d4a21f')]},
 escudo:{n:'Escudo',k:['escudo'],f:o=>[cyl([0,1,0],[.7,.7,.1],o.mat||'metal',C(o,'#2f5fb0'),[90,0,0]),tor([0,1,0],[.7,.05],'gold','#d4a21f'),sph([0,1,.07],.18,'gold','#d4a21f'),box([0,1,.06],[.1,1.2,.02],'gold','#d4a21f'),box([0,1,.06],[1.2,.1,.02],'gold','#d4a21f')]},
 candeeiro:{n:'Candeeiro',k:['candeeiro','poste','lampada','luminaria'],f:o=>[cyl([0,.06,0],[.25,.3,.12],'metal','#2b2b2b'),cyl([0,1.6,0],[.04,.05,3],'metal',C(o,'#3a3a3a')),sph([0,3.3,0],.26,'glass','#fff4c2'),cone([0,3.6,0],[.38,.25],'metal','#2b2b2b')]},
 foguetao:{n:'Foguetão',k:['foguetao','foguete','nave','rocket'],f:o=>[cyl([0,.05,0],[1.4,1.4,.1],'stone','#777'),cyl([0,2.1,0],[.6,.6,3],'metal',C(o,'#eeeeee')),cone([0,4.2,0],[.6,1.2],'plastic','#d33'),box([.75,.9,0],[.8,1.2,.1],'plastic','#d33'),box([-.75,.9,0],[.8,1.2,.1],'plastic','#d33'),box([0,.9,.75],[.1,1.2,.8],'plastic','#d33'),box([0,.9,-.75],[.1,1.2,.8],'plastic','#d33'),sph([0,2.9,.55],.22,'glass','#9fd8ff'),cyl([0,.5,0],[.35,.45,.3],'metal','#333')]},
 carro:{n:'Carro',k:['carro','automovel','coche','viatura'],f:o=>[box([0,.55,0],[4,.6,1.8],'metal',C(o,'#c0392b')),box([-.2,1.05,0],[2,.5,1.6],'metal',C(o,'#c0392b')),box([-.2,1.05,.81],[1.8,.35,.02],'glass','#9fd8ff'),box([-.2,1.05,-.81],[1.8,.35,.02],'glass','#9fd8ff'),...[[-1.25,-.95],[1.25,-.95],[-1.25,.95],[1.25,.95]].map(([x,z])=>cyl([x,.35,z],[.35,.35,.3],'plastic','#1a1a1a',[90,0,0])),sph([2,.6,.55],.12,'plastic','#ffe680'),sph([2,.6,-.55],.12,'plastic','#ffe680')]},
 bau:{n:'Baú',k:['bau','arca','cofre'],f:o=>[box([0,.35,0],[1.2,.7,.7],W(o),C(o,'#7a4d22')),box([0,.78,0],[1.2,.16,.72],W(o),'#6e4520'),box([-.4,.42,0],[.1,.84,.74],'gold','#d4a21f'),box([.4,.42,0],[.1,.84,.74],'gold','#d4a21f'),box([0,.65,.37],[.16,.22,.04],'gold','#d4a21f')]},
 ponte:{n:'Ponte',k:['ponte'],f:o=>[box([0,.5,0],[6,.2,2],W(o),C(o,'#8a5a2b')),...[-2.7,-.9,.9,2.7].flatMap(x=>[box([x,1,1],[.14,1,.14],W(o),'#6e4520'),box([x,1,-1],[.14,1,.14],W(o),'#6e4520')]),box([0,1.4,1],[6,.1,.1],W(o),'#6e4520'),box([0,1.4,-1],[6,.1,.1],W(o),'#6e4520'),cyl([-2.5,.2,0],[.2,.2,.5],'stone','#888'),cyl([2.5,.2,0],[.2,.2,.5],'stone','#888')]},
 cerca:{n:'Cerca',k:['cerca','vedacao','muro de madeira'],f:o=>[...[-2.5,-1.5,-.5,.5,1.5,2.5].map(x=>box([x,.6,0],[.15,1.2,.15],W(o),C(o,'#8a5a2b'))),box([0,.45,0],[5.2,.1,.06],W(o),'#7a4d22'),box([0,.9,0],[5.2,.1,.06],W(o),'#7a4d22')]},
 cogumelo:{n:'Cogumelo',k:['cogumelo','cogu'],f:o=>[cyl([0,.4,0],[.2,.26,.8],'fabric','#efe6d2'),sph([0,.95,0],.6,'plastic',C(o,'#d02a2a')),sph([.3,1.3,.2],.1,'plastic','#fff'),sph([-.25,1.35,-.1],.09,'plastic','#fff'),sph([.1,1.5,-.2],.08,'plastic','#fff')]},
 fogueira:{n:'Fogueira',k:['fogueira','lareira'],f:o=>[...[0,1,2,3,4,5,6,7].map(i=>sph([Math.cos(i*.785)*.7,.12,Math.sin(i*.785)*.7],.15,'stone','#777')),...[0,1,2].map(i=>cyl([0,.3,0],[.09,.09,1],'wood','#4a2c17',[70,i*60,0])),cone([0,.7,0],[.32,.9],'plastic','#ff7a1a'),cone([0,.65,0],[.18,.6],'plastic','#ffd24a')]}
};
export const names=Object.values(OBJ).map(o=>o.n.toLowerCase());
const MATS={madeira:'wood',metal:'metal',ferro:'metal',aco:'metal',pedra:'stone',tijolo:'brick',dourad:'gold',ouro:'gold',vidro:'glass',tecido:'fabric',relva:'grass',plastico:'plastic'};
const COLS={vermelh:'#c0392b',azul:'#2f6fd1',verde:'#3a9d4a',amarel:'#f1c40f',preto:'#222222',branc:'#f2f2f2',roxo:'#7e3fbf',laranja:'#e67e22',rosa:'#e86fa5',cinz:'#808080',castanho:'#6b4423'};
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

export function build(text){
  const t=norm(text);let best=null,at=1e9;
  for(const [id,o] of Object.entries(OBJ))for(const k of o.k){const i=t.indexOf(k);if(i>=0&&i<at){at=i;best=o}}
  if(!best)return null;
  const o={};
  for(const [k,v] of Object.entries(MATS))if(t.includes(k)){o.mat=v;break}
  for(const [k,v] of Object.entries(COLS))if(t.includes(k)){o.col=v;break}
  const k=/gigante|enorme/.test(t)?2:/grande/.test(t)?1.4:/pequen|mini/.test(t)?.6:1;
  const sc=a=>a.map(v=>+(v*k).toFixed(3));
  const parts=best.f(o).map((p,i)=>({...p,name:p.type+i,pos:sc(p.pos),size:sc(p.size)}));
  return {name:best.n,parts};
}
