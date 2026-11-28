(()=>{
const world=document.getElementById('world'),app=document.getElementById('app');
if(!world)return;
const PPC=6,prev=window.fetch.bind(window),base=x=>(x||'').split('?')[0];
const LINKS=new Map(),CH=new Map();
window.fetch=function(u,o){
  const p=prev(u,o);
  if(typeof u==='string'&&u.indexOf('/api/products?')===0)p.then(r=>r.clone().json().then(d=>{(d&&d.products||[]).forEach(x=>{if(x.link&&x.image)LINKS.set(base(x.image),x.link)})}).catch(()=>{}),()=>{});
  return p;
};
const chart=l=>{if(!l)return Promise.resolve([]);if(!CH.has(l))CH.set(l,prev('/api/sizechart?url='+encodeURIComponent(l)).then(r=>r.json()).then(d=>d.sizes||[]).catch(()=>[]));return CH.get(l)};
const RX=[['shoes',/sneaker|shoe|boot|sandal|slide|loafer|trainer|footwear|clog/],['hats',/\b(hat|hats|cap|caps|beanie|visor|snapback|headwear|balaclava)\b/],['shorts',/\bshorts\b/],['pants',/pant|jean|denim|trouser|cargo|jogger|legging|chino|bottoms/],['jackets',/jacket|coat|parka|puffer|windbreaker|bomber|vest|outerwear|anorak|blazer|shell/],['hoodies',/hoodie|sweatshirt|crewneck|crew neck|pullover|fleece|jumper|sweater|cardigan|zip-up|zip up/],['tees',/t-shirt|\btees?\b|shirt|\btops?\b|tank|polo|jersey|long sleeve|longsleeve|blouse|bodysuit/]];
const catOf=s=>{s=(s||'').toLowerCase();for(const[k,r]of RX)if(r.test(s))return k;return''};
const L=['XS','S','M','L','XL','XXL'];
const W={tees:[64,67,72,76,80,84],hoodies:[72,77,81,86,90,94],jackets:[73,77,81,85,90,94],pants:[46,49,52,55,58,61],shorts:[44,47,50,53,56,59],hats:[24,25,26,27,28,29]};
const sizesG=c=>{
  if(c==='shoes'){const a=[];for(let n=6;n<=13;n++)a.push({k:'US '+n,cm:27+(n-6)*.835});return{list:a,def:3}}
  return W[c]?{list:L.map((k,i)=>({k,cm:W[c][i]})),def:2}:null;
};
const R={tees:1.35,hoodies:1.45,jackets:1.4},flat=v=>v>75?v/2:v;
const bw=(c,m)=>{
  if(R[c])return m.chest!=null?flat(m.chest)*R[c]:null;
  if(c==='pants'||c==='shorts'){if(m.hip!=null)return flat(m.hip)*1.05;if(m.waist!=null)return flat(m.waist)*1.28}
  return null;
};
const brandList=(el,c)=>(el._ch||[]).map(o=>({k:o.label,cm:bw(c,o.m)})).filter(x=>x.cm&&x.cm>20&&x.cm<130);
const defKey=l=>(l.find(x=>/^m$/i.test(x.k))||l[Math.floor(l.length/2)]).k;
const SEP=' ¦';
const mk=t=>{t=t||'';const m=t.match(/ ¦(?:([gb]):)?(.+)$/);return m?{base:t.slice(0,m.index),mode:m[1]||'g',key:m[2]}:{base:t,mode:null,key:null}};
function apply(el,mode,key,rc){
  const t=mk(el.dataset.title),c=catOf(t.base),z=sizesG(c);if(!z)return;
  let list=mode==='b'?brandList(el,c):z.list;
  if(!list.length){mode='g';list=z.list}
  const dk=mode==='b'?defKey(list):z.list[z.def].k;
  const s=list.find(x=>x.k===key)||list.find(x=>x.k===dk);
  const old=el.offsetWidth||300,w=Math.round(s.cm*PPC);
  el.style.width=w+'px';
  if(rc&&el._x!=null){el._x+=(old-w)/2;el.style.transform='translate3d('+el._x+'px,'+el._y+'px,0)'}
  el.dataset.title=t.base+SEP+mode+':'+s.k;
}
function init(el){
  if(el._szi)return;el._szi=1;
  const t=mk(el.dataset.title),c=catOf(t.base);if(!sizesG(c))return;
  if(!t.mode)el._auto=1;
  if(t.mode!=='b')apply(el,'g',t.key,!t.mode);
  chart(LINKS.get(base(el.dataset.src))).then(s=>{
    el._ch=s;el._chd=1;
    if(t.mode==='b')apply(el,'b',t.key,false);
    else if(el._auto&&brandList(el,c).length){el._auto=0;apply(el,'b',null,true)}
    show();
  });
}
const st=document.createElement('style');
st.textContent='#szb{position:fixed;left:50%;top:calc(64px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:26;max-width:min(580px,94vw);background:var(--card);color:var(--ink);border:1.5px solid var(--line);border-radius:22px;padding:10px 12px;box-shadow:0 12px 32px rgba(18,20,43,.18);display:flex;flex-direction:column;gap:8px;align-items:center}#szb[hidden]{display:none}#szb .r{display:flex;gap:4px;flex-wrap:wrap;justify-content:center}#szb button{padding:6px 12px;font-size:13px}#szb button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}#szb p{margin:0;font-size:12px;color:var(--mute);text-align:center}';
document.head.appendChild(st);
const bar=document.createElement('div');bar.id='szb';bar.hidden=true;document.body.appendChild(bar);
const btn=(t,on,fn,dis)=>{const b=document.createElement('button');b.type='button';b.textContent=t;if(on)b.className='on';if(dis)b.disabled=true;else b.onclick=fn;return b};
function show(){
  const el=world.querySelector('.piece.sel');
  if(!el||(app&&app.hidden)){bar.hidden=true;return}
  init(el);const t=mk(el.dataset.title),c=catOf(t.base),z=sizesG(c);
  if(!z){bar.hidden=true;return}
  const bl=brandList(el,c),mode=(t.mode==='b'&&bl.length)?'b':'g',list=mode==='b'?bl:z.list;
  const cur=list.find(x=>x.k===t.key)||list.find(x=>x.k===(mode==='b'?defKey(list):z.list[z.def].k));
  bar.textContent='';
  const m=document.createElement('div');m.className='r';
  m.append(btn(el._chd?(bl.length?'True to brand':'True to brand (no chart found)'):'True to brand…',mode==='b',()=>{el._auto=0;apply(el,'b',null,true);show()},!bl.length),
           btn('General sizing',mode==='g',()=>{el._auto=0;apply(el,'g',null,true);show()}));
  const r=document.createElement('div');r.className='r';
  list.forEach(s=>r.append(btn(s.k,s===cur,()=>{el._auto=0;apply(el,mode,s.k,true);show()})));
  const p=document.createElement('p');
  const dim='Shown at '+Math.round(cur.cm)+' cm ('+Math.round(cur.cm/2.54)+' in) wide.';
  p.textContent=mode==='b'?'From this brand’s own size chart. '+dim:(el._chd&&!bl.length?'No size chart found on this brand’s page, so general sizing is used. ':'General sizing, not this brand’s own chart. ')+dim;
  bar.append(m,r,p);bar.hidden=false;
}
new MutationObserver(()=>{world.querySelectorAll('.piece').forEach(init);show()}).observe(world,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
addEventListener('hashchange',show);
})();
