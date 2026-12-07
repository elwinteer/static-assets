from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("window.FBMOCK={docs:{}};window.winteerNative=new Proxy({},{get:()=>(async()=>({}))})")
    pg.goto('file:///home/claude/static-assets/index.html');pg.wait_for_timeout(2500)
    r=pg.evaluate("""(()=>{
    G.push({id:'t1',name:'Juego Publico',hours:3,status:'Jugando'});
    ST.vlt={g:[{id:'v1',name:'Secreto Total',hours:9}],ses:[{g:'v1',s:1,h:1}],rv:[],x:{gg:{v1:{}},inf:{v1:{}}}};
    // contaminaciones simuladas en datos que SÍ se sincronizan
    G.push({id:'v1',name:'Secreto Total',hours:9});
    INFO.v1={ig:{x:1}};GOOD.v1=1;
    ST.otro={v1:{a:1},lista:[{g:'v1',h:2},{g:'t1',h:1}],nombres:['Secreto Total','Juego Publico'],ses:[{g:'v1'}]};
    ST.log={'2026-12-07':3};
    const out=JSON.stringify(acPack());
    const res={packVault:/v1|Secreto/.test(out),packPublic:/t1|Juego Publico/.test(out),
      vltKey:!!acPack().ST.vlt};
    // now playing nunca con juego de la bóveda
    S.playing={id:'v1',t:Date.now()};res.nowVaultInG=frNow().n;
    S.playing={id:'t1',t:Date.now()};res.nowPublic=frNow().n;
    S.vplay={id:'v1',t:Date.now()};res.nowWhileVaultPlay=frNow().n;S.vplay=null;
    S.vok=1;res.nowWhileVaultOpen=frNow().n;S.vok=0;
    S.vweb=1;res.nowVaultWeb=frNow().n;S.vweb=0;
    res.snapNow=frSnap().now;
    // nube contaminada: scrub al leer
    const R=acScrub({G:[{id:'v1',name:'Secreto Total'},{id:'t2',name:'Otro'}],ST:{x:{v1:1,k:[{g:'v1'},{g:'t2'}]}},info:{v1:{}},good:{v1:1}});
    res.pull=JSON.stringify(R);
    return res})()""")
    for k,v in r.items():print(k,v)
    print(errs)
