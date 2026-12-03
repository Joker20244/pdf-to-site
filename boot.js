async function __lp(b,n){let s='';for(let i=1;i<=n;i++){s+=await (await fetch(b+'.part'+i)).text()}return s}
(async()=>{try{(0,eval)(await __lp('pdfjs',2));(0,eval)(await __lp('pdfworker',5));const s=document.createElement('script');s.src='app.js';document.body.appendChild(s)}catch(e){document.documentElement.dataset.booterr=String(e)}})();
