from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("window.FBMOCK={docs:{}};window.winteerNative=new Proxy({},{get:()=>(async()=>({}))})")
    pg.goto('file:///home/claude/static-assets/index.html');pg.wait_for_timeout(2500)
    r=pg.evaluate("""(()=>{
    const W=['Dark','Ñoño','Éxodo','Sombra','Quest','Hades','Fénix','Neo','Zeta','Último','Rey','Isla','Cruz','Mundo','Blade','X','Yo','Café','X','A','Ñ'];
    let seed=12345;const rnd=n=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed%n};
    const nameOf=()=>{const k=1+rnd(3);return Array.from({length:k},()=>W[rnd(W.length)]).join(rnd(2)?' ':'-')+(rnd(3)?'':' ('+(2000+rnd(25))+')')};
    let leaks=0,lost=0,iters=1500,examples=[];
    for(let it=0;it<iters;it++){
      const vg=Array.from({length:1+rnd(5)},(_,i)=>({id:rnd(2)?'v'+(1e12+it*10+i):'g'+(500000+it*10+i),name:nameOf(),app:rnd(2)?String(900000+it*10+i):0,exe:rnd(2)?'E:/Priv'+it+'_'+i+'/g.exe':''}));
      ST.vlt={g:vg,ses:[],rv:[],x:{}};
      const pub={id:'pub'+it,name:'Pub'+it+' Totalmente Distinto'};
      const v=vg[rnd(vg.length)];
      const forms=[x=>x.id,x=>x.name,x=>x.name.toUpperCase(),x=>' '+x.name.replace(/[ -]/g,'_')+' ',x=>x.name.normalize('NFD').replace(/[\\u0300-\\u036f]/g,'')];
      const tok=forms[rnd(forms.length)](v);
      const dirty={G:[pub,{id:v.id,name:v.name,app:v.app}],ST:{a:{b:[{g:v.id,h:1},{g:pub.id}],[String(v.id)]:1,names:[tok,pub.name]},txt:pub.name+'\\t1\\n'+tok+'\\t'+(v.app||'')+'\\n'+pub.name+'\\t2',now:tok,deep:{x:{y:{z:[{n:tok},{n:pub.name}]}}}},info:{[String(v.id)]:{}}};
      const out=acScrub(JSON.parse(JSON.stringify(dirty)),null,false),js=JSON.stringify(out),n=acN(v.name);
      const bad=js.includes(String(v.id))||acN(js).includes(n)&&n.length>=3&&false;
      // chequeo exacto: ningún valor/clave del resultado coincide con el privado
      let hit=false;const walk=x=>{if(x===null)return;if(typeof x==='string'){if(x.split('\\n').some(l=>{const a=l.split('\\t')[0];return acN(a)===n||acN(l)===n||l===String(v.id)||acN(x)===n}))hit=true;if(String(x)===String(v.id))hit=true}else if(Array.isArray(x))x.forEach(walk);else if(typeof x==='object'){for(const k in x){if(String(k)===String(v.id)||(acN(k)===n&&n.length>=3))hit=true;walk(x[k])}if(x.g!==undefined&&String(x.g)===String(v.id))hit=true;if(x.id!==undefined&&String(x.id)===String(v.id))hit=true}else if(String(x)===String(v.id))hit=true};walk(out);
      if(hit||bad){leaks++;if(examples.length<3)examples.push([v.name,String(v.id),js.slice(0,200)])}
      if(!js.includes(pub.id)||!js.includes('Pub'+it+' Totalmente Distinto'))lost++;
    }
    return {iters,leaks,lost,examples}})()""")
    print(r,errs)
