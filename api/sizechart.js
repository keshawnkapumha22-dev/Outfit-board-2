const UA="Mozilla/5.0 (compatible; OutfitBoard/0.4)";
const blocked=h=>h==="localhost"||h.endsWith(".local")||/^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.)/.test(h)||h.includes(":");
const dec=s=>s.replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&#8243;|&Prime;/g,'"').replace(/\s+/g," ").trim();
const SZ=/^(xxs|xs|s|m|l|xl|xxl|xxxl|2xl|3xl|4xl|one size|os|small|medium|large|x-small|x-large|\d{1,2}(\.5)?)$/i;
const norm=l=>({small:"S",medium:"M",large:"L","x-small":"XS","x-large":"XL"}[l.toLowerCase()]||l.toUpperCase());
const KEYS=[["inseam",/inseam/],["waist",/waist/],["hip",/hip|seat/],["shoulder",/shoulder/],["sleeve",/sleeve/],["chest",/chest|bust|pit|across|width/],["length",/length|height/]];
const num=c=>{const m=c.replace(/,/g,".").match(/(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?/);return m?(m[2]?(+m[1]+ +m[2])/2:+m[1]):null};
const rows=t=>[...t.matchAll(/<tr[\s\S]*?<\/tr>/gi)].map(r=>[...r[0].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map(c=>dec(c[1]))).filter(r=>r.length>1);
function parse(t){
  let g=rows(t);if(g.length<3)return null;
  const col0=g.slice(1).filter(r=>SZ.test(r[0])).length,row0=g[0].slice(1).filter(c=>SZ.test(c)).length;
  if(row0>=3&&col0<3)g=g[0].map((_,i)=>g.map(r=>r[i]||""));
  const keys=g[0].map(c=>{const s=c.toLowerCase();for(const[k,r]of KEYS)if(r.test(s))return k;return null});
  const body=g.slice(1).filter(r=>SZ.test(r[0]));
  if(body.length<3||!keys.some(Boolean))return null;
  const txt=dec(t),hint=/\bcm\b|centim/i.test(txt)?"cm":/\binch|\bin\b|"/i.test(txt)?"in":"";
  const out=body.map(r=>{const m={};keys.forEach((k,i)=>{if(k&&i>0&&m[k]==null){const v=num(r[i]||"");if(v!=null)m[k]=v}});return{label:norm(r[0]),m}}).filter(o=>Object.keys(o.m).length);
  const vals=out.flatMap(o=>[o.m.chest,o.m.waist,o.m.hip].filter(v=>v!=null));
  if(hint==="in"||(!hint&&vals.length&&Math.max(...vals)<=52))out.forEach(o=>{for(const k in o.m)o.m[k]=+(o.m[k]*2.54).toFixed(1)});
  return out;
}
module.exports=async(req,res)=>{
  res.setHeader("Cache-Control","s-maxage=3600, stale-while-revalidate");
  try{
    const u=new URL(String(req.query.url||""));
    if(!/^https?:$/.test(u.protocol)||blocked(u.hostname))return res.status(400).json({sizes:[]});
    const r=await fetch(u.href,{headers:{"User-Agent":UA,Accept:"text/html"},signal:AbortSignal.timeout(6000)});
    if(!r.ok)return res.status(200).json({sizes:[]});
    const html=(await r.text()).slice(0,2000000);
    for(const m of html.matchAll(/<table[\s\S]*?<\/table>/gi)){const s=parse(m[0]);if(s&&s.length>=3)return res.status(200).json({sizes:s})}
    return res.status(200).json({sizes:[]});
  }catch(e){return res.status(200).json({sizes:[]})}
};
