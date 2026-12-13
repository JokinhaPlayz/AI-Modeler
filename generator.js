// Gerador integrado: cria modelos a partir de texto, sem chave e sem rede.
export const SYS=`És um modelador 3D profissional de props para jogos (Roblox, Unity, Godot). Converte o pedido num modelo detalhado. Responde APENAS com JSON válido, sem texto à volta:
{"name":string,"parts":[{"name":string,"type":"...","pos":[x,y,z],"size":[...],"pts":[...],"rot":[rx,ry,rz em graus],"material":"wood|metal|gold|stone|brick|grass|fabric|plastic|glass","color":"#rrggbb"}]}
Tipos e size: rbox [largura,altura,profundidade,raioBisel] (caixa com bordas arredondadas, usa em vez de box); box [l,a,p]; sphere [raio]; cylinder [raioTopo,raioBase,altura]; cone [raio,altura]; torus [raioGrande,raioTubo]; capsule [raio,comprimento];
lathe: size [1] e pts=[[raio,y],...] perfil revolucionado à volta do eixo Y (usa para vasos, garrafas, colunas, copos, pés, cabos, cúpulas; começa em y=0 e acaba perto de raio 0 para fechar; 10 a 20 pontos);
extrude: size [profundidade,bisel] e pts=[[x,y],...] contorno 2D no plano XY (usa para lâminas, escudos, asas, letras, painéis com forma; 6 a 20 pontos);
tube: size [raio] e pts=[[x,y,z],...] caminho suave (usa para cabos, tubos, braços curvos, argolas).
Unidades: 1 = cerca de 1 metro. Y é para cima. A base do objeto assenta em y=0.
Qualidade profissional: 40 a 120 peças; silhueta credível e proporções reais; todos os cantos com bisel (rbox, nunca caixas afiadas); pormenores secundários (parafusos, rebites, molduras, juntas, costuras, gravações em relevo); simetria; variação subtil de cor e material entre peças; cores realistas e harmoniosas; material certo em cada peça.`;

const P=(type,pos,size,material,color,rot)=>({type,pos,size,material,color,rot:rot||[0,0,0]});
const box=(p,s,m,c,r)=>P('box',p,s,m,c,r), cyl=(p,s,m,c,r)=>P('cylinder',p,s,m,c,r), sph=(p,r,m,c)=>P('sphere',p,[r],m,c),
      cone=(p,s,m,c,r)=>P('cone',p,s,m,c,r), tor=(p,s,m,c,r)=>P('torus',p,s,m,c,r);
const rbx=(p,s,r,m,c,rot)=>P('rbox',p,[...s,r],m,c,rot),L=(p,pts,m,c,rot)=>({...P('lathe',p,[1],m,c,rot),pts}),
      X=(p,pts,d,b,m,c,rot)=>({...P('extrude',p,[d,b],m,c,rot),pts}),T=(p,pts,r,m,c)=>({...P('tube',p,[r],m,c),pts});
const W=o=>o.mat||'wood', C=(o,d)=>o.col||d;
const tower=(x,z,r,h,o)=>[cyl([x,h/2,z],[r,r*1.05,h],o.mat||'stone',C(o,'#8d8d86')),cone([x,h+r*.9,z],[r*1.3,r*1.8],'brick','#8b2e2e'),
  box([x,h*.7,z+r*.98],[.3,.5,.08],'glass','#223'),box([x,h*.35,z+r*1.02],[.3,.5,.08],'glass','#223')];

const OBJ={
 mesa:{n:'Mesa',k:['mesa','secretaria','bancada'],f:o=>[rbx([0,1,0],[2.4,.12,1.3],.04,W(o),C(o,'#8a5a2b')),rbx([0,.9,.5],[2.1,.1,.05],.015,W(o),C(o,'#6e4520')),rbx([0,.9,-.5],[2.1,.1,.05],.015,W(o),C(o,'#6e4520')),...[[-1,-.5],[1,-.5],[-1,.5],[1,.5]].map(([x,z])=>rbx([x*.95,.47,z*.95],[.14,.94,.14],.025,W(o),C(o,'#6e4520')))]},
 cadeira:{n:'Cadeira',k:['cadeira','banco','assento'],f:o=>[rbx([0,.55,0],[.6,.08,.6],.03,W(o),C(o,'#8a5a2b')),rbx([0,1.05,-.27],[.6,.9,.06],.03,W(o),C(o,'#7a4d22')),rbx([0,1.2,-.24],[.5,.12,.03],.012,W(o),'#8a5a2b'),rbx([0,.95,-.24],[.5,.12,.03],.012,W(o),'#8a5a2b'),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>rbx([x*.26,.26,z*.26],[.07,.52,.07],.02,W(o),C(o,'#6e4520')))]},
 cama:{n:'Cama',k:['cama'],f:o=>[box([0,.3,0],[1.6,.3,2.1],W(o),C(o,'#8a5a2b')),box([0,.55,0],[1.5,.22,2],'fabric','#e8e8f0'),box([0,.72,-.75],[.9,.14,.4],'fabric','#ffffff'),box([0,.68,.35],[1.52,.05,1.2],'fabric',o.col||'#3b5ea8'),box([0,.8,-1.08],[1.7,1,.08],W(o),'#6e4520'),box([0,.35,1.04],[1.7,.5,.08],W(o),'#6e4520')]},
 casa:{n:'Casa',k:['casa','moradia','cabana','chale'],f:o=>[box([0,1.25,0],[4,2.5,4],o.mat||'brick',C(o,'#b5654a')),box([-1.15,3.2,0],[2.7,.2,4.5],'wood','#5a3a22',[0,0,32]),box([1.15,3.2,0],[2.7,.2,4.5],'wood','#5a3a22',[0,0,-32]),box([0,.9,2.02],[.9,1.8,.08],'wood','#4a2c17'),sph([.3,.9,2.1],.04,'gold'),box([-1.2,1.5,2.02],[.8,.8,.06],'glass','#bfe6ff'),box([1.2,1.5,2.02],[.8,.8,.06],'glass','#bfe6ff'),box([1.3,3.7,-1],[.5,1.3,.5],'brick','#8a4a38'),box([0,.08,2.6],[1.4,.16,1],'stone','#999')]},
 torre:{n:'Torre',k:['torre'],f:o=>[...tower(0,0,1,5,o),box([0,.8,1.02],[.7,1.6,.08],'wood','#4a2c17')]},
 castelo:{n:'Castelo',k:['castelo','fortaleza','forte'],f:o=>{const m=o.mat||'stone',c=C(o,'#8d8d86');return[...[[-4,-4],[4,-4],[-4,4],[4,4]].flatMap(([x,z])=>tower(x,z,1.2,5.5,o)),box([0,1.75,4],[8,3.5,.6],m,c),box([0,1.75,-4],[8,3.5,.6],m,c),box([4,1.75,0],[.6,3.5,8],m,c),box([-4,1.75,0],[.6,3.5,8],m,c),box([0,3,0],[3,6,3],m,c),cone([0,7,0],[2.4,2.4],'brick','#8b2e2e'),box([0,1.2,4.35],[1.6,2.4,.1],'wood','#4a2c17'),cyl([0,9,0],[.04,.04,2],'metal','#555'),box([.45,9.6,0],[.9,.5,.04],'fabric','#b02a2a')]}},
 arvore:{n:'Árvore',k:['arvore','carvalho'],f:o=>[cyl([0,1.2,0],[.3,.42,2.4],'wood','#5b3a1e'),sph([0,3.3,0],1.5,'grass',C(o,'#3f8a2c')),sph([.9,2.8,.3],1,'grass','#4b9a35'),sph([-.8,2.9,-.4],1.1,'grass','#36792a'),sph([.1,4.1,.2],.9,'grass','#4b9a35')]},
 pinheiro:{n:'Pinheiro',k:['pinheiro','pinus','abeto'],f:o=>[cyl([0,.6,0],[.22,.3,1.2],'wood','#5b3a1e'),...[0,1,2,3].map(i=>cone([0,1.7+i*.9,0],[1.6-i*.33,1.5],'grass',C(o,'#2f6b34')))]},
 espada:{n:'Espada',k:['espada','sabre','lamina'],f:o=>[X([0,.62,0],[[-.08,0],[.08,0],[.075,1.7],[0,1.95],[-.075,1.7]],.035,.01,o.mat||'metal',C(o,'#b9bfc7')),rbx([0,1.5,.02],[.025,1.5,.012],.004,'metal','#e6eaee'),rbx([0,.58,0],[.72,.08,.13],.03,'gold','#d4a21f'),sph([-.37,.58,0],.07,'gold','#d4a21f'),sph([.37,.58,0],.07,'gold','#d4a21f'),L([0,.04,0],[[0,.0],[.035,.0],[.045,.14],[.04,.3],[.045,.46],[.035,.5],[0,.5]],'fabric','#4a2c17'),...[.12,.22,.32,.42].map(y=>tor([0,.04+y,0],[.044,.006],'metal','#2b2b2b',[90,0,0])),sph([0,.02,0],.075,'gold','#d4a21f')]},
 escudo:{n:'Escudo',k:['escudo'],f:o=>[X([0,0,0],[[-.6,1.6],[.6,1.6],[.6,.9],[.35,.35],[0,0],[-.35,.35],[-.6,.9]],.09,.03,o.mat||'metal',C(o,'#2f5fb0')),X([0,0,.01],[[-.07,1.5],[.07,1.5],[.07,.2],[-.07,.2]],.11,.012,'gold','#d4a21f'),X([0,0,.01],[[-.5,1.12],[.5,1.12],[.5,1.0],[-.5,1.0]],.11,.012,'gold','#d4a21f'),L([0,1.06,.07],[[0,0],[.2,0],[.17,.07],[.1,.11],[0,.12]],'gold','#d4a21f',[90,0,0])]},
 candeeiro:{n:'Candeeiro',k:['candeeiro','poste','lampada','luminaria'],f:o=>[L([0,0,0],[[0,0],[.32,0],[.32,.07],[.16,.16],[.08,.3],[.055,.5],[.05,3],[.07,3.08],[0,3.08]],'metal',C(o,'#2b2b2b')),T([0,3,0],[[0,3,0],[0,3.4,0],[.18,3.58,0],[.55,3.6,0]],.035,'metal','#2b2b2b'),L([.55,3.5,0],[[.32,0],[.3,.08],[.16,.2],[.03,.26],[0,.26]],'metal','#2b2b2b'),sph([.55,3.47,0],.15,'glass','#fff1b8'),tor([0,.6,0],[.06,.012],'metal','#444',[90,0,0])]},
 foguetao:{n:'Foguetão',k:['foguetao','foguete','nave','rocket'],f:o=>[cyl([0,.05,0],[1.4,1.4,.1],'stone','#777'),cyl([0,2.1,0],[.6,.6,3],'metal',C(o,'#eeeeee')),cone([0,4.2,0],[.6,1.2],'plastic','#d33'),box([.75,.9,0],[.8,1.2,.1],'plastic','#d33'),box([-.75,.9,0],[.8,1.2,.1],'plastic','#d33'),box([0,.9,.75],[.1,1.2,.8],'plastic','#d33'),box([0,.9,-.75],[.1,1.2,.8],'plastic','#d33'),sph([0,2.9,.55],.22,'glass','#9fd8ff'),cyl([0,.5,0],[.35,.45,.3],'metal','#333')]},
 carro:{n:'Carro',k:['carro','automovel','coche','viatura'],f:o=>[box([0,.55,0],[4,.6,1.8],'metal',C(o,'#c0392b')),box([-.2,1.05,0],[2,.5,1.6],'metal',C(o,'#c0392b')),box([-.2,1.05,.81],[1.8,.35,.02],'glass','#9fd8ff'),box([-.2,1.05,-.81],[1.8,.35,.02],'glass','#9fd8ff'),...[[-1.25,-.95],[1.25,-.95],[-1.25,.95],[1.25,.95]].map(([x,z])=>cyl([x,.35,z],[.35,.35,.3],'plastic','#1a1a1a',[90,0,0])),sph([2,.6,.55],.12,'plastic','#ffe680'),sph([2,.6,-.55],.12,'plastic','#ffe680')]},
 bau:{n:'Baú',k:['bau','arca','cofre'],f:o=>[box([0,.35,0],[1.2,.7,.7],W(o),C(o,'#7a4d22')),box([0,.78,0],[1.2,.16,.72],W(o),'#6e4520'),box([-.4,.42,0],[.1,.84,.74],'gold','#d4a21f'),box([.4,.42,0],[.1,.84,.74],'gold','#d4a21f'),box([0,.65,.37],[.16,.22,.04],'gold','#d4a21f')]},
 ponte:{n:'Ponte',k:['ponte'],f:o=>[box([0,.5,0],[6,.2,2],W(o),C(o,'#8a5a2b')),...[-2.7,-.9,.9,2.7].flatMap(x=>[box([x,1,1],[.14,1,.14],W(o),'#6e4520'),box([x,1,-1],[.14,1,.14],W(o),'#6e4520')]),box([0,1.4,1],[6,.1,.1],W(o),'#6e4520'),box([0,1.4,-1],[6,.1,.1],W(o),'#6e4520'),cyl([-2.5,.2,0],[.2,.2,.5],'stone','#888'),cyl([2.5,.2,0],[.2,.2,.5],'stone','#888')]},
 cerca:{n:'Cerca',k:['cerca','vedacao','muro de madeira'],f:o=>[...[-2.5,-1.5,-.5,.5,1.5,2.5].map(x=>box([x,.6,0],[.15,1.2,.15],W(o),C(o,'#8a5a2b'))),box([0,.45,0],[5.2,.1,.06],W(o),'#7a4d22'),box([0,.9,0],[5.2,.1,.06],W(o),'#7a4d22')]},
 cogumelo:{n:'Cogumelo',k:['cogumelo','cogu'],f:o=>[cyl([0,.4,0],[.2,.26,.8],'fabric','#efe6d2'),sph([0,.95,0],.6,'plastic',C(o,'#d02a2a')),sph([.3,1.3,.2],.1,'plastic','#fff'),sph([-.25,1.35,-.1],.09,'plastic','#fff'),sph([.1,1.5,-.2],.08,'plastic','#fff')]},
 fogueira:{n:'Fogueira',k:['fogueira','lareira'],f:o=>[...[0,1,2,3,4,5,6,7].map(i=>sph([Math.cos(i*.785)*.7,.12,Math.sin(i*.785)*.7],.15,'stone','#777')),...[0,1,2].map(i=>cyl([0,.3,0],[.09,.09,1],'wood','#4a2c17',[70,i*60,0])),cone([0,.7,0],[.32,.9],'plastic','#ff7a1a'),cone([0,.65,0],[.18,.6],'plastic','#ffd24a')]},
 vaso:{n:'Vaso',k:['vaso','jarra'],f:o=>[L([0,0,0],[[0,0],[.34,0],[.4,.05],[.55,.4],[.6,.8],[.46,1.25],[.3,1.4],[.34,1.52],[.42,1.58],[.38,1.6],[.3,1.55],[.27,1.45],[.27,1.2],[0,1.2]],o.mat||'plastic',C(o,'#2f6f8f')),tor([0,.8,0],[.6,.015],'gold','#d4a21f',[90,0,0])]},
 garrafa:{n:'Garrafa',k:['garrafa'],f:o=>[L([0,0,0],[[0,0],[.28,0],[.3,.05],[.3,.9],[.25,1.1],[.12,1.3],[.1,1.6],[.115,1.66],[.09,1.7],[0,1.7]],'glass',C(o,'#4c9a5a')),L([0,1.7,0],[[0,0],[.1,0],[.1,.12],[0,.12]],'metal','#b5322a')]},
 coluna:{n:'Coluna',k:['coluna','pilar'],f:o=>[L([0,0,0],[[0,0],[.5,0],[.5,.15],[.4,.2],[.32,.3],[.3,.35],[.28,2.6],[.3,2.9],[.4,3.0],[.5,3.1],[.5,3.25],[0,3.25]],o.mat||'stone',C(o,'#d8d2c4'))]},
 peao:{n:'Peão de xadrez',k:['peao','xadrez'],f:o=>[L([0,0,0],[[0,0],[.35,0],[.37,.06],[.3,.12],[.2,.2],[.15,.5],[.17,.62],[.25,.66],[.25,.72],[.15,.78],[.2,.9],[.2,1.0],[.12,1.1],[0,1.12]],o.mat||'plastic',C(o,'#f0ead8'))]},
 taca:{n:'Taça',k:['taca','calice','trofeu'],f:o=>[L([0,0,0],[[0,0],[.3,0],[.32,.04],[.12,.12],[.07,.4],[.11,.46],[.45,.7],[.55,1.1],[.5,1.1],[.42,.78],[.1,.52],[0,.5]],o.mat||'gold',C(o,'#d4a21f')),T([.5,.9,0],[[.52,.95,0],[.8,.9,0],[.85,.7,0],[.55,.55,0]],.025,'gold','#d4a21f'),T([-.5,.9,0],[[-.52,.95,0],[-.8,.9,0],[-.85,.7,0],[-.55,.55,0]],.025,'gold','#d4a21f')]},
 copo:{n:'Copo',k:['copo'],f:o=>[L([0,0,0],[[0,0],[.28,0],[.3,.02],[.4,.9],[.38,.9],[.27,.06],[0,.06]],'glass',C(o,'#cfe9f7'))]}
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
  const parts=best.f(o).map((p,i)=>({...p,name:p.type+i,pos:sc(p.pos),size:sc(p.size),...(p.pts?{pts:p.pts.map(sc)}:{})}));
  return {name:best.n,parts};
}
