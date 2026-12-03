(function(){
const $=s=>document.querySelector(s);
const STOP=new Set('https http www arxiv com org the and for that with this from are was were have has not but you your can will all any one our their they them its into than then also more most such which when what where how who why about over only each other some use used using each been being a an of to in on at by is it as or be if we في من على إلى الى عن مع هذا هذه ذلك التي الذي التى هو هي هم ما لا أن إن كان كانت يكون تكون او أو ثم قد كل بعد قبل عند حتى هناك لكن أي'.split(' '));
let pdfjsLib=window['pdfjs-dist/build/pdf']||window.pdfjsLib;
window.pdfjsWorker=window.pdfjsWorker||window['pdfjs-dist/build/pdf.worker'];pdfjsLib.GlobalWorkerOptions.workerSrc='data:,';
const drop=$('#drop'),inp=$('#file');
drop.addEventListener('click',()=>inp.click());
inp.addEventListener('change',()=>inp.files[0]&&run(inp.files[0]));
['dragover','dragenter'].forEach(e=>drop.addEventListener(e,x=>{x.preventDefault();drop.classList.add('over')}));
['dragleave','drop'].forEach(e=>drop.addEventListener(e,x=>{x.preventDefault();drop.classList.remove('over')}));
drop.addEventListener('drop',x=>{const f=x.dataTransfer.files[0];f&&run(f)});
document.querySelectorAll('[data-sample-key]').forEach(b=>b.onclick=async()=>{try{b.textContent='بيحمل...';const r=await fetch(window.__SAMPLES[b.dataset.sampleKey]);const bl=await r.blob();run(new File([bl],b.dataset.sampleKey+'.pdf',{type:'application/pdf'}))}catch(e){b.textContent='حصل خطأ'}});
document.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>setStyle(b.dataset.style));
function setStyle(s){document.getElementById('pde').dataset.style=s;document.querySelectorAll('[data-style]').forEach(b=>b.classList.toggle('on',b.dataset.style===s))}
setStyle('pastel');
$('#newbtn').onclick=()=>{$('#site').hidden=true;$('#start').hidden=false;inp.value=''};
$('#dl').onclick=()=>{
  const c=document.getElementById('pde').cloneNode(true);
  c.querySelectorAll('script,#start,#newbtn,#dl,.types,.samples').forEach(e=>e.remove());
  c.querySelector('#site').hidden=false;
  const html='<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+(window.DOCNAME||'موقع تفاعلي')+'</title><style>'+(window.__ENGINE_CSS||'')+'</style></head><body>'+c.outerHTML+'<script>('+wire.toString()+')();<\/script></body></html>';
  const blob=new Blob([html],{type:'text/html'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(window.DOCNAME||'site')+'.html';a.click();
};

async function wasmInWorker(){if(window.__forceShim)return false;return await new Promise(res=>{try{const w=new Worker(URL.createObjectURL(new Blob(['WebAssembly.compile(new Uint8Array([0,97,115,109,1,0,0,0])).then(()=>postMessage(1),()=>postMessage(0))'],{type:'text/javascript'})));w.onmessage=e=>{res(!!e.data);w.terminate()};w.onerror=()=>res(false);setTimeout(()=>res(false),3000)}catch(e){res(false)}})}
class MainWorker{
  constructor(){const me=this;this.onmessage=null;this.onerror=null;
    window.postMessage=function(m){setTimeout(()=>me.onmessage&&me.onmessage({data:m}),0)};
    const oa=window.addEventListener;
    window.addEventListener=function(t,f,o){if(t==='message'){const g=f;f=function(e){if(e&&e.data&&typeof e.data==='object'&&'action' in e.data&&'jobId' in e.data)return g.call(this,e)}}return oa.call(window,t,f,o)};
    const sc=document.createElement('script');sc.textContent=window.__ocrWorkerCode;document.head.appendChild(sc);window.addEventListener=oa}
  postMessage(m){setTimeout(()=>window.dispatchEvent(new MessageEvent('message',{data:m})),0)}
  terminate(){}addEventListener(){}removeEventListener(){}
}
async function getOcr(prog){
  if(!window.__guard){window.__guard=1;const h=e=>{document.documentElement.dataset.dbg=(document.documentElement.dataset.dbg||'')+' | E '+String(e.message||(e.reason&&(e.reason.message||e.reason))).slice(0,120);e.preventDefault();e.stopImmediatePropagation()};window.addEventListener('error',h,true);window.addEventListener('unhandledrejection',h,true)}
  if(window.__ocr)return window.__ocr;
  const lazy=async(id)=>{prog&&prog('تجهيز الـ OCR (أول مرة بس)');
    if(id==='ocrt')return await (await fetch(window.__OCRT_URL)).text();
    const n=window.__OCRW_PARTS||1;let s='';
    for(let i=1;i<=n;i++){if(n>1)prog&&prog('تجهيز الـ OCR '+i+'/'+n);s+=(await (await fetch('ocrw.part'+i)).text()).replace(/\r?\n$/,'')}
    return s};
  const src=window.__ocrSrc?await window.__ocrSrc():{worker:await lazy('ocrw'),tess:await lazy('ocrt')};
  const sc=document.createElement('script');sc.textContent=src.tess;document.head.appendChild(sc);
  const url=URL.createObjectURL(new Blob([src.worker],{type:'text/javascript'}));
  const dbg=t=>{document.documentElement.dataset.dbg=(document.documentElement.dataset.dbg||'')+' | '+t};
  dbg('tess '+typeof Tesseract);
  const to=new Promise((_,rej)=>setTimeout(()=>rej(new Error('OCR timeout')),120000));
  const real=await wasmInWorker();dbg('realworker '+real);
  window.__ocrWorkerCode=src.worker;const OW=window.Worker;if(!real)window.Worker=MainWorker;
  try{window.__ocr=await Promise.race([to,Tesseract.createWorker('ara+eng',1,{workerPath:url,workerBlobURL:false,corePath:'core.js',langPath:'https://local.invalid',cacheMethod:'none',gzip:false,errorHandler:e=>dbg('werr '+(e&&e.message||e)),logger:m=>{dbg(m.status+' '+Math.round((m.progress||0)*100));prog&&prog(m)}})])}finally{window.Worker=OW}
  return window.__ocr;
}
async function ocrPage(page,p,prog){
  const w=await getOcr(prog);
  const vp0=page.getViewport({scale:1});const sc=Math.min(2.2,1800/vp0.width);const vp=page.getViewport({scale:sc});
  const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
  await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
  const {data}=await w.recognize(c,{},{blocks:true,text:true});
  const out=[];
  (data.blocks||[]).forEach(b=>(b.paragraphs||[]).forEach(pa=>(pa.lines||[]).forEach(l=>{const t=(l.text||'').replace(/\s+/g,' ').trim();if(t.length>1)out.push({t,y:-l.bbox.y0,h:l.bbox.y1-l.bbox.y0,p,x:l.bbox.x0,w:l.bbox.x1-l.bbox.x0,ocr:1})})));
  if(!out.length&&data.text)data.text.split('\n').forEach((t,i)=>{t=t.trim();if(t)out.push({t,y:-i*20,h:12,p,x:0,w:0,ocr:1})});
  if(out.length>6){
    const mid=c.width/2;
    const rows=[];for(const l of out){const r=rows.find(r=>Math.abs(r.y-l.y)<Math.max(6,l.h*0.6));r?r.items.push(l):rows.push({y:l.y,items:[l]})}
    const fullW=rows.filter(r=>Math.min(...r.items.map(i=>i.x))<mid-c.width*0.06&&Math.max(...r.items.map(i=>i.x+i.w))>mid+c.width*0.06).length;
    const rl=rows.filter(r=>{const cx=r.items.reduce((a,i)=>a+i.x+i.w/2,0)/r.items.length;return cx<mid}).length;
    const two=rows.length>=6&&fullW<=rows.length*0.3&&rl>rows.length*0.25&&rows.length-rl>rows.length*0.25;
    const sd=l=>(l.x+l.w/2<mid)?1:0;
    out.sort((a,b)=>(two?sd(a)-sd(b):0)||b.y-a.y);
  }
  return out;
}
function normOcr(ls){
  ls.forEach(l=>{l.t=l.t.replace(/[\u200e\u200f\u202a-\u202e]/g,'').replace(/\s+/g,' ').trim()});
  ls=ls.filter(l=>{const a=(l.t.match(/[A-Za-z\u0600-\u06FF0-9]/g)||[]).length;return l.t.length>=3&&a/l.t.length>=0.62});
  const hs=ls.map(l=>l.h).sort((a,b)=>a-b);const m=hs[Math.floor(hs.length/2)]||10;
  const k=10/m;ls.forEach(l=>{l.y*=k;const r=l.h/m;l.h=r>=1.45&&l.t.length<70?10*r:10});
  return ls;
}
async function run(file){
  $('#start').hidden=true;$('#load').hidden=false;
  const prog=t=>$('#loadtxt').textContent=t;
  try{
    window.DOCNAME=file.name.replace(/\.pdf$/i,'');
    const data=new Uint8Array(await file.arrayBuffer());
    const pdf=await pdfjsLib.getDocument({data}).promise;
    const lines=[];const imgs=[];let usedOcr=false,ocrFail='';
    for(let p=1;p<=pdf.numPages;p++){
      prog('تحليل الصفحة '+p+' من '+pdf.numPages);
      const page=await pdf.getPage(p);
      const tc=await page.getTextContent();
      let pl=pageLines(tc,p,page.view[2]-page.view[0]);
      const chars=pl.reduce((a,l)=>a+l.t.length,0);
      const flips=pl.reduce((a,l)=>a+(l.flipped||0),0);
      const single=tc.items.filter(i=>i.str&&i.str.trim().length===1).length;
      const fragmented=tc.items.length>30&&single>tc.items.length*0.55;
      if((chars<20||flips>=3||fragmented)&&p<=30){
        const why=chars<20?'صورة':'قراءتها ضعيفة';
        prog('الصفحة '+p+' '+why+'، بعدّي عليها تاني بالـ OCR عشان تطلع أدق');
        try{
          const oc=normOcr(await ocrPage(page,p,m=>{if(m.status==='recognizing text')prog('تدقيق صفحة '+p+' بالـ OCR ... '+Math.round(m.progress*100)+'%')}));
          const score=l=>l.reduce((a,x)=>a+((x.t.match(/[\u0600-\u06FF]/g)||[]).length),0);
          if(chars<20||score(oc)>score(pl)*1.12){pl=oc;usedOcr=true}
        }catch(e){console.error(e);ocrFail=e.message}
      }
      lines.push(...pl);
      if(p<=12){const vp=page.getViewport({scale:0.9});const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await page.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;imgs[p]=c.toDataURL('image/jpeg',0.6)}
    }
    prog('بناء الموقع');
    let ls=cleanLines(lines,pdf.numPages);
    let meta='';try{const m=await pdf.getMetadata();meta=((m.info&&m.info.Title)||'').trim()}catch(e){}
    const tl=pickTitle(ls,meta,window.DOCNAME);
    window.DOCNAME=tl;
    const doc=structure(ls);
    if(doc.length&&doc[0].title===tl){if(doc[0].blocks.length)doc[0].title='المقدمة';else doc.shift()}
    CUR=null;window.OCRNOTE=usedOcr?'تمت قراءة صفحات الصور بالـ OCR، ممكن يكون فيه أخطاء في بعض الكلمات':(ocrFail?'فشل الـ OCR: '+ocrFail:'');build(doc,imgs,pdf.numPages);
    $('#load').hidden=true;$('#site').hidden=false;window.scrollTo(0,0);
  }catch(e){console.error(e);$('#load').hidden=true;$('#start').hidden=false;$('#start').querySelector('.small').textContent='مقدرتش أقرأ الملف: '+e.message}
}
function fixRtl(t){
  if(!/[\u0600-\u06FF]/.test(t))return t;
  const ws=t.split(' ');
  const ar=ws.filter(w=>/[\u0600-\u06FF]/.test(w));
  if(ar.length<2)return t;
  const endsLa=ar.filter(w=>/لا$/.test(w)&&w.length>3).length;
  const startsAl=ar.filter(w=>/^ال/.test(w)).length;
  const endsWaw=ar.filter(w=>/وو$/.test(w)).length;
  if(endsLa>=2&&endsLa>Math.max(1,startsAl*2)||endsWaw>=3){
    return ws.map(w=>{
      if(!/[\u0600-\u06FF]/.test(w))return w;
      const lead=(w.match(/^[^\u0600-\u06FF]+/)||[''])[0],tail=(w.match(/[^\u0600-\u06FF]+$/)||[''])[0];
      const core=w.slice(lead.length,w.length-tail.length);
      const sw=s=>({'(':')',')':'(','[':']',']':'[','{':'}','}':'{'}[s])||s;
      const revG=s=>{if(typeof Intl!=='undefined'&&Intl.Segmenter){const sg=new Intl.Segmenter('ar',{granularity:'grapheme'});return [...sg.segment(s)].map(x=>x.segment).reverse().join('')}return [...s].reverse().join('')};
      return tail.split('').map(sw).join('')+revG(core)+lead.split('').map(sw).join('');
    }).join(' ').replace(/([\d٠-٩][\d٠-٩.,٫٬%]*)/g,m=>[...m].reverse().join(''));
  }
  return t;
}
function pageLines(tc,p,pw){
  let it=tc.items.filter(i=>i.str).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],h:Math.abs(i.transform[3])||i.height||10,w:i.width,f:i.fontName}));
  // lam-alef ligature glyphs: pdf.js emits [alef-variant (zero width)] [zero-width space] [ال] at one x. Real order is ال + variant; a lone [space][ال] pair is لا reversed.
  {const AF=/^[\u0622\u0623\u0625\u0627]$/;
   it.forEach((i,k)=>{if(i.s!=='\u0627\u0644')return;
     const same=j=>it[j]&&Math.abs(it[j].x-i.x)<0.05&&Math.abs(it[j].y-i.y)<0.5&&it[j].w<0.05;
     let j=k-1,sp=false;while(same(j)&&!it[j].s.trim()){sp=true;j--}
     if(same(j)&&AF.test(it[j].s)){i.s='\u0627\u0644'+it[j].s;it[j].s='';for(let q=j+1;q<k;q++)it[q].s=''}
     else if(sp){i.s='\u0644\u0627';for(let q=j+1;q<k;q++)it[q].s=''}});
   const LIG2={'\u0627\u0644':'\u0644\u0627','\u0625\u0644':'\u0644\u0625','\u0623\u0644':'\u0644\u0623','\u0622\u0644':'\u0644\u0622'};
   it.forEach(i=>{if(LIG2[i.s])i.s=LIG2[i.s]});
   it=it.filter(i=>i.s)}
  const mid=pw/2;const cross=it.filter(i=>i.x<mid-4&&i.x+i.w>mid+4&&i.s.trim().length>3).length;
  const L=it.filter(i=>i.x+i.w/2<mid).length,R=it.length-L;
  const rws=[];for(const i of it){const r=rws.find(r=>Math.abs(r.y-i.y)<Math.max(2,i.h*0.4));r?r.items.push(i):rws.push({y:i.y,items:[i]})}
  const fullW=rws.filter(r=>Math.min(...r.items.map(i=>i.x))<mid-10&&Math.max(...r.items.map(i=>i.x+i.w))>mid+10).length;
  const two=pw&&it.length>40&&rws.length>=6&&fullW<=rws.length*0.25&&cross<=it.length*0.04&&L>it.length*0.3&&R>it.length*0.3;
  const arab=it.filter(i=>/[\u0590-\u08FF\uFB50-\uFEFF]/.test(i.s)).length>it.length/2;
  const wideY=two?rws.filter(r=>Math.min(...r.items.map(i=>i.x))<mid-10&&Math.max(...r.items.map(i=>i.x+i.w))>mid+10).map(r=>r.y):[];
  const side=i=>two?(wideY.some(y=>Math.abs(y-i.y)<Math.max(2,i.h*0.4))?0:((i.x+i.w/2<mid)?(arab?1:0):(arab?0:1))):0;
  it.sort((a,b)=>side(a)-side(b)||b.y-a.y||a.x-b.x);
  const rows=[];
  for(const i of it){const sd=side(i);const r=rows.find(r=>r.sd===sd&&Math.abs(r.y-i.y)<Math.max(2,i.h*0.4));r?r.items.push(i):rows.push({y:i.y,sd,items:[i]})}
  rows.sort((a,b)=>a.sd-b.sd||b.y-a.y);
  // table columns: align cell boundaries across rows (single-column pages)
  if(!two&&rows.length>=3){
    const bnd=[];
    rows.forEach(r=>{const it2=[...r.items].sort((a,b)=>b.x-a.x);
      for(let k=1;k<it2.length;k++){const q=it2[k-1],c=it2[k];const mh=Math.max(q.h,c.h);const gap=q.x-(c.x+c.w);if(gap>mh)bnd.push(c.x+c.w+gap/2)}});
    bnd.sort((a,b)=>a-b);
    const cl=[];bnd.forEach(x=>{const c=cl[cl.length-1];if(c&&x-c.x<18){c.x=(c.x*c.n+x)/(c.n+1);c.n++}else cl.push({x,n:1})});
    const cols=cl.filter(c=>c.n>=3).map(c=>c.x);
    if(cols.length)rows.forEach(r=>{const it2=[...r.items].sort((a,b)=>b.x-a.x);r.sp=[];
      cols.forEach(gx=>{for(let k=1;k<it2.length;k++){const q=it2[k-1],c=it2[k];const gap=q.x-(c.x+c.w);if(gap>1&&Math.abs(c.x+c.w+gap/2-gx)<22){r.sp.push(gx);break}}})});
  }
  return rows.map(r=>{
    const rtl=/[\u0590-\u08FF\uFB50-\uFEFF]/.test(r.items.map(i=>i.s).join(''));
    const mkRe=/^[\u064B-\u0652\u0670\u0640\u06D6-\u06ED\u08F0-\u08FF\s]+$/;
    const bases=r.items.filter(i=>!mkRe.test(i.s));
    r.items.filter(i=>mkRe.test(i.s)&&i.s.trim()).forEach(m=>{
      const cx=m.x+m.w/2;let best=null,bk=1e18;
      bases.forEach(b=>{const lo=b.x,hi=b.x+b.w;const d=cx<lo?lo-cx:(cx>hi?cx-hi:0);const key=d*1e6+Math.abs(cx-(lo+hi)/2);if(key<bk){bk=key;best=b}});
      if(rtl){let bl=null,bdl=1e18;bases.forEach(b=>{const bc=b.x+b.w/2;if(bc<=cx){const d=cx-bc;if(d<bdl){bdl=d;bl=b}}});if(bl&&bdl<14)best=bl}
      if(best)best.s+=m.s.replace(/\s+/g,'');
    });
    if(bases.length)r.items=bases;
    r.items.sort((a,b)=>rtl?b.x-a.x:a.x-b.x);
    if(rtl)for(let k=0;k<r.items.length-1;k++){const A=r.items[k],B=r.items[k+1];
      const isAlf=i=>/^[\u0622\u0623\u0625\u0627\uFE81-\uFE88]$/.test(i.s),isLam=i=>/^[\u0644\uFEDD-\uFEE0]$/.test(i.s);
      if(isAlf(A)&&isLam(B)){const ov=Math.min(A.x+A.w,B.x+B.w)-Math.max(A.x,B.x);if(ov>Math.min(A.w,B.w)*0.35){r.items[k]=B;r.items[k+1]=A}}}
    let t='';r.items.forEach((i,k)=>{if(k){const q=r.items[k-1];const gap=rtl?q.x-(i.x+i.w):i.x-(q.x+q.w);const mh=Math.max(i.h,q.h);if(gap>mh*1.3||(r.sp&&r.sp.length&&gap>1&&r.sp.some(gx=>Math.abs(gx-(i.x+i.w+gap/2))<22))){t+='\t';(r.gx=r.gx||[]).push(gap)}else if(gap>mh*0.22&&!/\s$/.test(t)&&!/^\s/.test(i.s))t+=' '}t+=i.s});t=t.normalize('NFKC');
    const fx=fixRtl(t);const fl=fx!==t;t=fx;
    t=t.replace(/\s+([\u064B-\u0652\u0670])/g,'$1');
    t=t.replace(/([\u064B-\u0652\u0670])\1+/g,'$1');
    t=t.replace(/([\u064B-\u0652\u0670]{3,})/g,s=>s.slice(0,2));
    t=t.replace(/([.!؟?,،:：؛])\s*[\u064B-\u0652\u0670]+/g,'$1');
    t=t.replace(/[\u0600-\u06FF]*\u0649[\u0600-\u06FF]/g,w=>{let a=[...w];for(let i=0;i<a.length-1;i++){if(a[i]==='\u0649'&&/[\u0621-\u064A]/.test(a[i+1])){const x=a[i];a[i]=a[i+1];a[i+1]=x}}return a.join('')});
    t=t.split(' ').map(w=>{
      if(!/[\u0600-\u06FF]/.test(w))return w;
      const tp=w.match(/^([\s\S]*?)([^\u0600-\u06FF]+)$/);
      const core=tp?tp[1]:w,tail=tp?tp[2]:'';
      const tn=(core.match(/\u064B/g)||[]).length;
      if(tn&&core.indexOf('\u064B')<core.length-1)return core.replace(/\u064B/g,'')+'\u064B'.repeat(tn)+tail;
      return w;
    }).join(' ');
    t=t.replace(/اهلل/g,'الله');
    t=t.replace(/(?:\.\s*){4,}/g,' …… ');
    t=t.replace(/\s+([:：،؛.؟?])(?=\s|$)/g,'$1');
    const h=Math.max(...r.items.filter(i=>i.s.trim()).map(i=>i.h),1);
    return {t:t.replace(/[^\S\t]+/g,' ').trim(),gx:r.gx,y:r.y,h:Math.round(h*10)/10,p,x:Math.min(...r.items.map(i=>i.x)),flipped:fl?1:0};
  }).filter(l=>l.t&&/[\u0621-\u064A\u0671-\u06D3A-Za-z0-9٠-٩]/.test(l.t)&&!/^\d{1,2}\/\d{1,2}\/\d{2,4},?\s.*(AM|PM)?$/.test(l.t)&&!/^file:\/\//.test(l.t)&&!/^\d+\/\d+$/.test(l.t));
}
function cleanLines(lines,np){
  const norm=t=>t.replace(/[0-9٠-٩]+/g,'#').replace(/\s+/g,' ').trim().toLowerCase();
  let out=lines.filter(l=>!/^[\d٠-٩]{1,4}$/.test(l.t)&&!/^(page|صفحة)\s*[\d٠-٩]+(\s*(of|من|\/)\s*[\d٠-٩]+)?$/i.test(l.t));
  if(np>=4){const pages={};out.forEach(l=>{const k=norm(l.t);(pages[k]=pages[k]||new Set()).add(l.p)});out=out.filter(l=>{const k=norm(l.t);return !(k.length>2&&pages[k].size>=Math.max(3,np*0.4))})}
  return out;
}
function pickTitle(ls,meta,fname){
  const p1=ls.filter(l=>l.p===1);
  const cnt={};ls.forEach(l=>{const k=Math.round(l.h);cnt[k]=(cnt[k]||0)+l.t.length});
  const body=+(Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0]||[10])[0]||10;
  const big=p1.filter(l=>l.h>=body*1.35&&l.t.length<110&&l.t.length>2&&(!l.ocr||(l.t.split(/\s+/).length>=2&&!/[*+|=_]/.test(l.t))));
  if(big.length){const mx=Math.max(...big.map(l=>l.h));const t=big.filter(l=>Math.abs(l.h-mx)<0.6).slice(0,3).map(l=>l.t).join(' ');if(t.length>2)return t}
  if(meta&&meta.length>3&&!/^(untitled|microsoft word|document)/i.test(meta)&&!/\.(docx?|pdf|indd)$/i.test(meta))return meta;
  return fname.replace(/[_-]+/g,' ');
}
function structure(lines){
  {let k=0;const tb=l=>l.t.includes('\t');
   while(k<lines.length){if(!tb(lines[k])){k++;continue}
     let j=k;while(j<lines.length&&tb(lines[j]))j++;
     const run=lines.slice(k,j),cs=run.map(l=>l.t.split('\t').length),mode=[...cs].sort((a,b)=>a-b)[Math.floor(cs.length/2)];
     if(run.length>=3&&mode>=2&&cs.filter(c=>c===mode).length>=run.length*0.7)run.forEach(l=>{l.tbl=mode});
     else run.forEach(l=>{l.t=l.t.replace(/\t+/g,' ').replace(/\s+/g,' ').trim()});
     k=j}}
  const cnt={};lines.forEach(l=>{const k=Math.round(l.h);cnt[k]=(cnt[k]||0)+l.t.length});
  const body=+(Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0]||[10])[0]||10;
  let th=1.2;
  let sizes=[...new Set(lines.filter(l=>l.h>=body*th).map(l=>Math.round(l.h)))].sort((a,b)=>b-a);
  if(!sizes.length&&lines.length>6){th=1.08;sizes=[...new Set(lines.filter(l=>l.h>=body*th).map(l=>Math.round(l.h)))].sort((a,b)=>b-a)}
  const lvl=l=>{const r=Math.round(l.h);if(r<body*th)return 0;const i=sizes.indexOf(r);return i<=0?1:2};
  const bul=/^([•●▪■◦\-–—*·]|\d{1,2}[.)]|[a-zA-Z][.)]|[٠-٩]{1,2}[.)])\s*/;
  const secs=[];let cur=null,prev=null;
  const start=(t,p,l)=>{cur={title:t,page:p,level:l,blocks:[]};secs.push(cur)};
  for(const l of lines){
    const lv=lvl(l);
    if(lv&&!(l.ocr&&/[*+|=_]/.test(l.t))&&l.t.length<90&&l.t.split(/\s+/).length<=14&&!/[,،]\s*$/.test(l.t)){
      if(prev&&prev.heading&&prev.page===l.p&&Math.round(prev.h)===Math.round(l.h)&&cur){cur.title+=' '+l.t}else start(l.t,l.p,lv);
      prev={heading:true,page:l.p,h:l.h,y:l.y};continue;
    }
    if(!cur)start('المقدمة',l.p,1);
    if(l.tbl&&l.t.includes('\t')){const cells=l.t.split('\t').map(x=>x.trim());while(cells.length&&!cells[cells.length-1])cells.pop();while(cells.length&&!cells[0])cells.shift();
      if(cells.length>l.tbl&&l.gx&&l.gx.length>=cells.length-1){const keep=l.gx.map((g,j)=>[g,j]).sort((a,b)=>b[0]-a[0]).slice(0,l.tbl-1).map(x=>x[1]).sort((a,b)=>a-b);
        const nc=[cells[0]];let cur2=0;for(let j=1;j<cells.length;j++){if(keep.includes(j-1))nc.push(cells[j]);else nc[nc.length-1]+=' '+cells[j]}cells.splice(0,cells.length,...nc)}
      if(cells.length===l.tbl&&!/[:：،]\s*$/.test(cells[cells.length-1])){
        const lt=cur.blocks[cur.blocks.length-1];
        if(lt&&lt.k==='table'&&lt.rows[0].length===cells.length)lt.rows.push(cells);else cur.blocks.push({k:'table',rows:[cells]});
        prev={heading:false,page:l.p,y:l.y,h:l.h};continue}
      l.t=l.t.replace(/\t+/g,' ').replace(/\s+/g,' ').trim()}
    const bm=bul.exec(l.t);
    const last=cur.blocks[cur.blocks.length-1];
    if(bm&&bm[0].length){cur.blocks.push({k:'li',t:l.t.replace(bul,'').trim()})}
    else if(last&&last.k!=='h'&&last.k!=='table'&&prev&&!prev.heading&&prev.page===l.p&&(prev.y-l.y)<body*1.9&&last.k!=='def'){last.t+=' '+l.t}
    else cur.blocks.push({k:'p',t:l.t});
    prev={heading:false,page:l.p,y:l.y,h:l.h};
  }
  // definitions
  const noDef=/^(fig|figure|table|algorithm|شكل|جدول|مثال|ملاحظة|تنبيه|تذكر|لاحظ|مهم|خلاصة|example|note|tip|remember|important)\b/i;
  secs.forEach(s=>s.blocks.forEach(b=>{if(b.k==='p'||b.k==='li'){
    const m=/^(.{2,38}?)\s*[:：]\s+(.{12,})$/.exec(b.t);
    if(m&&!noDef.test(m[1].trim())){b.k='def';b.a=m[1];b.b=m[2];return}
    const m2=/^(?:تعريف|يُقصد ب|يقصد ب|مفهوم)\s+(.{2,40}?)\s*(?:[:：]|\s+(?:هو|هي)\s+)\s*(.{12,})$/.exec(b.t);
    if(m2){b.k='def';b.a=m2[1];b.b=m2[2];return}
    const m3=/^([\u0600-\u06FF][^:：؟?]{1,34}?)\s+(?:هو|هي|عبارة عن|هو عبارة عن|هي عبارة عن)\s+(.{15,})$/.exec(b.t);
    if(m3&&m3[1].trim().split(/\s+/).length<=4&&!/^[وفب]/.test(m3[1])&&!noDef.test(m3[1])){b.k='def';b.a=m3[1];b.b=m3[2]}
  }}));
  // merge tiny sections
  const out=[];secs.forEach(s=>{if(!s.blocks.length&&s.level===2&&out.length){out[out.length-1].blocks.push({k:'p',t:s.title})}else if(s.blocks.length||s.level===1)out.push(s)});
  return out.length?out:[{title:'المحتوى',page:1,level:1,blocks:[{k:'p',t:'ملقتش نص قابل للقراءة. غالبًا الملف صور (ممسوح ضوئيًا).'}]}];
}
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const TYPES={lesson:'درس / شرح',quiz:'أسئلة وتدريبات',story:'قصة / نص سردي',report:'تقرير وأرقام',plan:'خطة / قائمة',article:'مقال عام'};
const THEME={lesson:'pastel',quiz:'pastel',story:'paper',report:'satreen',plan:'joker',article:'joker'};
const isQ=t=>{if(!t||/[:：]\s*$/.test(t))return false;return /[؟?]\s*$/.test(t)||/^(س|سؤال|question|q)\s*\d*\s*[:：.)\-]/i.test(t)||/^(ما(?=\s)|ماذا|لماذا|كيف(?=\s)|متى|أين|اين(?=\s)|علّل|علل(?=\s)|بيّن|بين(?=\s)|اشرح|قارن|اختر|أكمل|اكمل|عرّف|عرف(?=\s)|عدّد|عدد(?=\s)|استخرج|حدّد|حدد(?=\s)|ناقش|فسّر|فسر|ضع(?=\s))/.test(t)};
const isA=t=>/^(ج|الإجابة|الاجابة|answer|a)\s*[:：.)\-]/i.test(t||'');
function detect(secs){
  const bl=secs.flatMap(s=>s.blocks),nb=bl.length||1;
  const btxt=b=>b.t||(b.a?b.a+': '+b.b:(b.rows?b.rows.map(r=>r.join(' ')).join(' '):''));
  const txt=bl.map(btxt).join('\n');
  const words=txt.split(/\s+/).length||1;
  const qs=bl.filter(b=>isQ(b.t||b.a)).length,li=bl.filter(b=>b.k==='li').length,defs=bl.filter(b=>b.k==='def').length;
  const nums=(txt.match(/\d[\d,.٫٬]*/g)||[]).length;
  const lk=(txt.match(/(الدرس|أهداف|هدف|تعريف|مفهوم|قاعدة|شرح|مثال|تدريب|الوحدة|lesson|objective|definition|example|chapter|unit)/gi)||[]).length;
  const rk=(txt.match(/(إجمالي|اجمالي|مبيعات|إيرادات|ربح|جنيه|ريال|دولار|revenue|profit|sales|\$|€)/gi)||[]).length;
  const sk=(txt.match(/(قال|قالت|ثم |وكان|فجأة|ذات يوم|كان يا ما كان|once upon|suddenly|said)/gi)||[]).length;
  const kp=bl.filter(b=>{const t=b.k==='def'?b.a+': '+b.b:(b.t||'');return t.length<70&&/[:：\-–]\s*[-+]?\d[\d,.٫٬]*\s?(%|k|M|مليون|ألف|جنيه|ريال|دولار|\$|€)?\s*$/.test(t)&&/\D{3}/.test(t)}).length;
  const lis=bl.filter(b=>b.k==='li');const liw=lis.length?lis.reduce((a,b)=>a+b.t.split(/\s+/).length,0)/lis.length:0;
  const paras=bl.filter(b=>b.k==='p');const avg=paras.length?paras.reduce((a,b)=>a+b.t.split(/\s+/).length,0)/paras.length:0;
  const sc={
    quiz:(qs>=3?(qs/nb)*3.2:(qs>=1?0.3:0))+(/(اختر الإجابة|الإجابة الصحيحة|صح أم خطأ|ضع علامة|ضع \(|اختر ما يناسب|أكمل ما يلي|اكمل ما يلي)/.test(txt)?0.5:0),
    report:Math.min(kp*0.22,1.5)+Math.min(rk/words*60,1.2)+(kp>=2?(nums/words)*2:0),
    lesson:(defs/nb)*2.2+Math.min(lk/nb*2,1.4)+(secs.length>=4?.2:0),
    plan:(li/nb>.35&&liw<18?(li/nb)*1.6+.2:0),
    story:(avg>22&&li/nb<.1&&defs===0?.7:0)+Math.min(sk/words*40,1.2),
    article:.5
  };
  const best=Object.entries(sc).sort((a,b)=>b[1]-a[1])[0][0];
  const why={quiz:`${qs} سؤال`,report:`${kp} رقم في سطور قصيرة وكلمات مالية`,lesson:`${defs} تعريف وعناوين شرح`,plan:`${li} نقطة قائمة`,story:`فقرات سردية طويلة`,article:'نص عام'}[best];
  return {type:best,why};
}
const num=s=>s.replace(/(\d[\d,.٫٬]*\s?%?)/g,'<b class="n">$1</b>');
const ARW=`<div class="arw"><svg viewBox="0 0 120 60" width="90"><path d="M20 6 C 90 10, 20 30, 90 50" class="ap"/><path d="M78 52 L92 51 L88 38" class="ap"/></svg></div>`;
function secHtml(s,i,type){
  let h=`<section class="sec${type==='story'?' in':''}" id="s${i}"><div class="num">${String(i+1).padStart(2,'0')}</div><h2 dir="auto">${esc(s.title)}</h2><div class="body">`;
  let ul=false;const close=()=>{if(ul){h+='</ul>';ul=false}};
  const T=t=>type==='report'?num(esc(t)):esc(t);
  if(type==='quiz'){
    let qn=0,open=false,ans='';
    const flush=()=>{if(open){h+=`<button class="qa-btn">أظهر الإجابة</button><div class="qa">${ans||'<i>الإجابة مش مكتوبة في الملف</i>'}</div></div>`;open=false;ans=''}};
    s.blocks.forEach(b=>{
      if(b.k==='table'){flush();h+='<table class="ptab" dir="auto">'+b.rows.map((r,ri)=>'<tr>'+r.map(cEl=>ri===0?`<th>${esc(cEl)}</th>`:`<td>${esc(cEl)}</td>`).join('')+'</tr>').join('')+'</table>';return}
      const t=b.t||(b.a?b.a+': '+b.b:'');
      if(isQ(t)){flush();qn++;open=true;h+=`<div class="qcard"><div class="qn">${qn}</div><div class="qt" dir="auto">${esc(t)}</div><textarea class="qin" placeholder="اكتب إجابتك هنا..." rows="2"></textarea>`}
      else if(open)ans+=`<p dir="auto">${esc(t.replace(/^(ج|الإجابة|الاجابة|answer|a)\s*[:：.)\-]\s*/i,''))}</p>`;
      else h+=`<p dir="auto">${esc(t)}</p>`;
    });flush();
  }else s.blocks.forEach(b=>{
    if(b.k==='table'){close();h+='<table class="ptab" dir="auto">'+b.rows.map((r,ri)=>'<tr>'+r.map(cEl=>ri===0?`<th>${esc(cEl)}</th>`:`<td>${T(cEl)}</td>`).join('')+'</tr>').join('')+'</table>';return}
    if(b.k==='li'){if(!ul){h+='<ul>';ul=true}h+=`<li class="pt" dir="auto">${T(b.t)}</li>`;return}
    close();
    if(b.k==='def')h+=`<div class="flip" dir="auto"><div class="fa">${esc(b.a)}<small>دوس تشوف الشرح</small></div><div class="fb">${esc(b.b)}</div></div>`;
    else{
      const parts=b.t.split(/\s*(?:→|->|⟶|⇒|=>|←)\s*/);
      const bm=/^(مثال|ملاحظة|تنبيه|تذكر|لاحظ|مهم|خلاصة|Example|Note|Tip|Remember|Important)\b\s*[:：\-–]?\s*(.*)$/i.exec(b.t);
      if(parts.length>=3&&parts.every(x=>x.length<48&&x.length>0))h+=`<div class="rel" dir="auto">`+parts.map((x,k)=>(k?'<span class="ra">➜</span>':'')+`<span class="rc"><i>${k+1}</i>${esc(x)}</span>`).join('')+`</div>`;
      else if(bm&&bm[2])h+=`<div class="bub" dir="auto"><span class="bt">${esc(bm[1])}</span><p>${T(bm[2])}</p></div>`;
      else h+=`<p dir="auto">${T(b.t)}</p>`;
    }
  });
  close();
  return h+`</div></section>`+(type==='lesson'?ARW:'');
}
function roadmap(secs){
  const n=secs.length,H=n*120+60;let pts=[];
  for(let i=0;i<n;i++)pts.push([300+170*Math.sin(i*1.35),60+i*120]);
  let d=`M ${pts[0][0]} ${pts[0][1]}`;
  for(let i=1;i<n;i++){const p=pts[i-1],q=pts[i];d+=` C ${p[0]} ${p[1]+60}, ${q[0]} ${q[1]-60}, ${q[0]} ${q[1]}`}
  let g='';pts.forEach((p,i)=>{const t=secs[i].title.length>26?secs[i].title.slice(0,25)+'…':secs[i].title;const left=p[0]>300;
    g+=`<g class="stop" data-t="s${i}"><circle cx="${p[0]}" cy="${p[1]}" r="26"/><text x="${p[0]}" y="${p[1]+6}" text-anchor="middle" class="sn">${i+1}</text><text x="${left?p[0]-40:p[0]+40}" y="${p[1]+6}" text-anchor="${left?'end':'start'}" class="st" >${esc(t)}</text></g>`});
  return `<div class="road"><b>خطوات الدرس</b><svg viewBox="0 0 600 ${H}" width="100%" style="direction:ltr"><path d="${d}" class="rp"/>${g}</svg></div>`;
}
function kpis(secs){
  const out=[];const re=/^(.{3,45}?)\s*[:：\-–]?\s*([-+]?\d[\d,.٫٬]*\s?(?:%|k|K|M|مليون|ألف|جنيه|ريال|دولار|\$|€)?)\s*$/;
  secs.forEach(s=>s.blocks.forEach(b=>{let t=b.k==='def'?b.a+': '+b.b:(b.t||'');t=t.replace(/%\s*(\d[\d.,٫]*)/,'$1%');if(t.length<70){const m=re.exec(t);if(m&&out.length<8)out.push([m[1].replace(/[:：]$/,''),m[2]])}}));
  if(out.length<2)return '';
  return `<div class="kpis"><b>أرقام مهمة</b><div class="kg">`+out.map(([l,v])=>{const p=/%/.test(v)?Math.min(100,parseFloat(v)):0;return `<div class="kpi"><div class="kv">${esc(v)}</div><div class="kl" dir="auto">${esc(l)}</div>${p?`<div class="kb"><i style="width:${p}%"></i></div>`:''}</div>`}).join('')+`</div></div>`;
}
var CUR=null;
function build(secs,imgs,n,forced){
  CUR={secs,imgs,n};
  const det=detect(secs);const type=forced||det.type;
  const all=secs.flatMap(s=>s.blocks.map(b=>b.t||b.a+' '+b.b)).join(' ');
  const freq={};(all.match(/[\u0600-\u06FFA-Za-z]{4,}/g)||[]).forEach(w=>{const k=w.toLowerCase();if(!STOP.has(k))freq[k]=(freq[k]||0)+1});
  const tags=Object.entries(freq).filter(e=>e[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,14).map(e=>e[0]);
  const words=all.split(/\s+/).length;
  let h=`<div class="types"><span class="tw">${forced?'اخترت النوع:':'اكتشفت إن الملف:'} <b>${TYPES[type]}</b>${forced?'':' ('+esc(det.why)+')'}</span>`+Object.entries(TYPES).map(([k,v])=>`<button class="tb${k===type?' on':''}" data-type="${k}">${v}</button>`).join('')+`</div>`;
  h+=`<div id="doc" data-type="${type}"><header class="hero"><div class="kick">${TYPES[type]} · ${n} صفحة · ${secs.length} قسم · ${words} كلمة</div><h1 dir="auto">${esc(window.DOCNAME)}</h1><div class="bar"><i id="barfill"></i></div><div class="small" id="barlbl"></div>${window.OCRNOTE?`<div class="ocrn">${esc(window.OCRNOTE)}</div>`:''}</header>`;
  if(type==='lesson')h+=roadmap(secs);
  if(type==='report')h+=kpis(secs);
  if(type!=='story'&&type!=='lesson')h+=`<nav class="nav">`+secs.map((s,i)=>`<a href="#s${i}" data-t="s${i}" class="l${s.level}" dir="auto">${esc(s.title)}</a>`).join('')+`</nav>`;
  h+=`<main>`;
  if(tags.length&&type!=='quiz'&&type!=='story')h+=`<div class="tags"><b>كلمات مفتاحية · دوس تفتح شرحها من الملف</b>`+tags.map(t=>`<button class="tag" data-w="${esc(t)}" dir="auto">${esc(t)}</button>`).join('')+`</div><div id="explain" hidden></div>`;
  secs.forEach((s,i)=>{h+=secHtml(s,i,type)+(imgs[s.page]?'':'')});
  h=h.replace(/(<\/div><\/section>)/g,'$1');
  h+=`</main>`;
  if(type==='story')h+=`<div class="pager"><button id="pp">→ السابق</button><span id="pc"></span><button id="pn">التالي ←</button></div>`;
  h+=`</div>`;
  $('#site-inner').innerHTML=h;
  setStyle(THEME[type]);
  document.querySelectorAll('.tb').forEach(b=>b.onclick=()=>build(CUR.secs,CUR.imgs,CUR.n,b.dataset.type));
  wire();
}
function wire(){
  const D=document,A=s=>[...D.querySelectorAll(s)],S=D.querySelector('#doc');
  A('[data-style]').forEach(b=>b.onclick=()=>{D.getElementById('pde').dataset.style=b.dataset.style;A('[data-style]').forEach(x=>x.classList.toggle('on',x===b))});
  const secs=A('.sec');let cur=0;
  A('.flip').forEach(f=>f.onclick=()=>f.classList.toggle('open'));
  A('li.pt').forEach(l=>l.onclick=()=>{l.classList.toggle('done');upd()});
  A('.sec h2').forEach(h=>h.onclick=()=>h.parentElement.classList.toggle('shut'));
  A('.qa-btn').forEach(b=>b.onclick=()=>{const q=b.nextElementSibling;q.classList.toggle('show');b.textContent=q.classList.contains('show')?'اخفي الإجابة':'أظهر الإجابة';upd()});
  A('.qcard .qin').forEach(t=>t.addEventListener('input',()=>{}));
  function pager(i){cur=Math.max(0,Math.min(secs.length-1,i));secs.forEach((s,k)=>s.classList.toggle('cur',k===cur));const pc=D.getElementById('pc');if(pc)pc.textContent=(cur+1)+' / '+secs.length;window.scrollTo({top:0,behavior:'smooth'})}
  if(S.dataset.type==='story'){pager(0);D.getElementById('pp').onclick=()=>pager(cur-1);D.getElementById('pn').onclick=()=>pager(cur+1)}
  A('[data-t]').forEach(a=>a.onclick=e=>{e.preventDefault();const el=D.getElementById(a.dataset.t);if(S.dataset.type==='story')pager(secs.indexOf(el));else el.scrollIntoView({behavior:'smooth',block:'start'})});
  const ex=D.getElementById('explain');
  A('.tag').forEach(t=>t.onclick=()=>{
    const on=!t.classList.contains('on');
    A('.tag').forEach(x=>x.classList.remove('on'));
    A('mark').forEach(m=>m.replaceWith(D.createTextNode(m.textContent)));
    if(ex)ex.hidden=true;
    if(!on)return;
    t.classList.add('on');
    const w=t.dataset.w,re=new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'gi'),sents=[];
    A('.sec p,.sec li,.fb').forEach(e=>{e.textContent.split(/(?<=[.!؟?])\s+/).forEach(x=>{if(x.toLowerCase().includes(w)&&sents.length<3)sents.push(x)});e.innerHTML=e.innerHTML.replace(re,m=>'<mark>'+m+'</mark>')});
    if(ex){ex.hidden=false;ex.innerHTML='<b></b><ul></ul>';ex.firstChild.textContent='«'+w+'» في الملف:';sents.forEach(x=>{const l=D.createElement('li');l.textContent=x;ex.lastChild.appendChild(l)})}
  });
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');const a=D.querySelector('.nav a[data-t="'+e.target.id+'"]');A('.nav a').forEach(x=>x.classList.toggle('cur',x===a))}}),{threshold:.2});
  secs.forEach(s=>io.observe(s));
  function upd(){const t=A('li.pt').length,d=A('li.pt.done').length,q=A('.qcard').length,qd=A('.qa.show').length;const lbl=D.getElementById('barlbl'),f=D.getElementById('barfill');let p=0,tx='';
    if(t){p=Math.round(d/t*100);tx=p+'% · '+d+' من '+t+' نقطة خلصتها'}else if(q){p=Math.round(qd/q*100);tx=qd+' من '+q+' سؤال راجعت إجابته'}
    if(f)f.style.width=p+'%';if(lbl)lbl.textContent=tx}
  upd();
}
window.__PDE={run,pageLines,cleanLines,structure,detect,pickTitle,fixRtl,ocr:{get:getOcr,page:ocrPage,norm:normOcr,shim:v=>{window.__forceShim=v}}};
})();
