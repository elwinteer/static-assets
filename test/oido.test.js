const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),path=require('path');
const s=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),a=s.indexOf('function clOido('),b=s.indexOf('\n',s.indexOf('const CLOW=',a)),{clOido,CLOW}=new Function(s.slice(a,b)+'\nreturn{clOido,CLOW}')();
const corre=(f,seg=3,sr=48000)=>{const x=new Float32Array(sr*seg);for(let i=0;i<x.length;i++)x[i]=f(i/sr);const o=clOido(sr,CLOW);let mx=[0,0,0],n=0;for(let at=0;at+1024<=x.length;at+=Math.round(sr*.02)){o.push(x,at);const v=o.feat();if(!v)continue;const y=o.red(v);n++;assert(Math.abs(y[0]+y[1]+y[2]-1)<1e-6);y.forEach((q,i)=>mx[i]=Math.max(mx[i],q))}return{mx,n}};
test('el modelo tiene las medidas justas',()=>{assert.equal(CLOW.a.length,CLOW.m.length*CLOW.b.length);assert.equal(CLOW.d.length,3*CLOW.b.length);assert.equal(CLOW.s.length,CLOW.m.length);for(const k in CLOW)assert(CLOW[k].every(Number.isFinite))});
test('en silencio no analiza nada',()=>assert.equal(corre(()=>0).n,0));
test('un ruido muy bajo no cuenta',()=>assert.equal(corre(()=>(Math.random()-.5)*.002).n,0));
test('sirve con 44100 y 48000',()=>{for(const sr of [44100,48000])assert(corre(t=>.1*Math.sin(t*6.283*180),2,sr).n>0)});
