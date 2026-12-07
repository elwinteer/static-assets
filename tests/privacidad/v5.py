from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("window.FBMOCK={docs:{}};window.__ST={};window.winteerNative=new Proxy({acctStatus:async()=>({signed:true,uid:'u1',cfg:true}),acctMark:async()=>Date.now(),acctFs:async(m,r,b)=>{if(m==='PATCH'){window.__ST[r]=b;return{status:200,j:b}}const d=window.__ST[r];return d?{status:200,j:d}:{status:404,j:null}}},{get:(t,k)=>k in t?t[k]:(async()=>({}))})")
    pg.goto('file:///home/claude/static-assets/index.html');pg.wait_for_timeout(2500)
    r=pg.evaluate("""(async()=>{
    const W=['Dark','Ñoño','Éxodo','Sombra','Quest','Hades','Fénix','Neo','Zeta','Último','Rey','Isla','Cruz','Mundo','Blade','Yo','Café','Log','Name','Lib'];
    let seed=777;const rnd=n=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed%n};
    const nameOf=()=>{const k=1+rnd(3);return Array.from({length:k},()=>W[rnd(W.length)]).join(rnd(2)?' ':'-')};
    const res={};
    // 1) verificador atrapa fugas aunque el filtro principal fallara (filtro desactivado a propósito)
    const realScrub=acScrub;let caught=0,missed=0,N=800;
    for(let it=0;it<N;it++){
      const vg=[{id:'v'+(1e12+it),name:nameOf(),app:rnd(2)?String(800000+it):0,exe:rnd(2)?'E:/P'+it+'/g.exe':''}];ST.vlt={g:vg,ses:[],rv:[],x:{}};const v=vg[0];
      const shapes=[{G:[{id:v.id,name:'x'}]},{a:{b:[{n:v.name}]}},{t:'x\\n'+v.name+'\\t1'},{[v.id]:1},{l:[v.name]},{now:v.name},{g:v.id}];
      const o=shapes[rnd(shapes.length)];
      if(acVerify(o,true))missed++;else caught++}
    res.verifyCaught=caught;res.verifyMissed=missed;
    // 2) sin falsos positivos: contenido 100% público nunca se bloquea (incluye nombres de claves como 'name','lib','log')
    let fp=0;for(let it=0;it<800;it++){const vg=[{id:'v'+(1e12+it),name:nameOf(),app:0}];ST.vlt={g:vg,ses:[],rv:[],x:{}};
      const pub={name:'Yo',lib:'Publico Uno\\nPublico Dos',log:{d:3},top:[{n:'Publico Tres',h:2}],now:''};if(!acVerify(acScrub(pub,null,true),true))fp++}
    res.falsePositives=fp;
    // 3) con el filtro principal ROTO (identidad), fbSet/acPush igual no filtran fuera nada privado
    ST.vlt={g:[{id:'v9',name:'Secreto Ultra',app:0}],ses:[],rv:[],x:{}};
    window.acScrub=()=>0;  // no afecta a las funciones ya enlazadas; simulamos con override local abajo
    return res})()""")
    print(r,errs)
