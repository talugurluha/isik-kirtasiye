/* Sahneyi kare kare çizer: node video/kare.mjs <çıktı klasörü> [saniye,saniye…] */
import {spawn} from 'node:child_process';import {mkdirSync,writeFileSync,rmSync} from 'node:fs';import {join,resolve} from 'node:path';import {pathToFileURL} from 'node:url';
const cik=resolve(process.argv[2]),FPS=30,SURE=21,ozel=process.argv[3]?.split(',').map(Number),ISCI=ozel?1:5;mkdirSync(cik,{recursive:true});
const url=pathToFileURL(join(import.meta.dirname,'sahne.html')).href,bekle=ms=>new Promise(r=>setTimeout(r,ms));
await Promise.all(Array.from({length:ISCI},async(_,w)=>{
 const port=9400+w,prof=join(cik,'..','profil'+w),c=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${prof}`,'--no-first-run','--hide-scrollbars','--window-size=1280,720','--allow-file-access-from-files','about:blank'],{stdio:'ignore'});
 let l;for(let i=0;i<50&&!l;i++){await bekle(200);l=await fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).catch(()=>0)}
 const ws=new WebSocket(l.find(x=>x.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let n=0;const b={};ws.onmessage=e=>{const m=JSON.parse(e.data);b[m.id]?.(m.result);delete b[m.id]};
 const g=(method,params={})=>new Promise(r=>{b[++n]=r;ws.send(JSON.stringify({id:n,method,params}))});
 await g('Emulation.setDeviceMetricsOverride',{width:1280,height:720,deviceScaleFactor:1,mobile:false});await g('Page.navigate',{url});await bekle(1500);
 await g('Runtime.evaluate',{expression:`Promise.all([...['400 90px Marcellus','700 90px Caveat','600 30px Figtree','700 30px Figtree','500 30px Figtree'].map(f=>document.fonts.load(f,'Işığü')),...[...document.images].map(i=>i.decode())])`,awaitPromise:true});
 const L=ozel||Array.from({length:FPS*SURE},(_,i)=>i/FPS);
 for(let i=w;i<L.length;i+=ISCI){await g('Runtime.evaluate',{expression:`render(${L[i]})`});const r=await g('Page.captureScreenshot',{format:'jpeg',quality:95});writeFileSync(join(cik,String(i).padStart(4,'0')+'.jpg'),Buffer.from(r.data,'base64'))}
 await g('Browser.close');await new Promise(r=>c.exitCode!==null?r():c.on('exit',r));await bekle(300);try{rmSync(prof,{recursive:true,force:true,maxRetries:5})}catch{}
}));console.log('bitti');
