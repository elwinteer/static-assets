from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("window.FBMOCK={docs:{}};window.winteerNative=new Proxy({acctFs:async()=>({status:200,j:{fields:{}}})},{get:(t,k)=>k in t?t[k]:(async()=>({}))})")
    pg.goto('file:///home/claude/static-assets/index.html');pg.wait_for_timeout(2500)
    r=pg.evaluate("""(async()=>{
    const out={};
    const VG=[{id:'v1',name:'A',app:111,exe:'D:/Priv/a/a.exe',dir:'D:/Priv/a',hours:1},
      {id:'v2',name:'Ñandú Quest',app:222,hours:1},{id:'v3',name:'Hades (2020)',hours:1},
      {id:77,name:'Game: The Sequel!',hours:1},{id:'v5',name:'日本語ゲーム',hours:1},{id:'v6',name:'Mi Juego 2',app:333,hours:1}];
    ST.vlt={g:VG,ses:[],rv:[],x:{}};
    const toks=['v1','v2','v3','v5','v6','77','Ñandú','Nandu','Hades (2020)','Game: The Sequel','日本語ゲーム','Mi Juego 2','D:/Priv'];
    const dirty={
      G:[{id:'p1',name:'Publico Uno',hours:2},{id:'v1',name:'A'},{id:'x9',name:'Ñandú Quest'},{id:'x8',name:'  hades 2020 '},{id:'x7',name:'MI-JUEGO-2'},{id:'x6',name:'Otro',app:222}],
      ST:{l:[{g:'v2',h:1},{g:'p1',h:2}],m:{v3:{a:1},p1:{a:2}},n:['Mi Juego 2','Hades II','Publico Uno','Game: The Sequel!'],deep:{a:{b:{c:[{id:77},{n:'日本語ゲーム'},{n:'Otro Publico'}]}}},
        txt:'Publico Uno\\t1\\nÑandú Quest\\t222\\nSecreto\\t333\\nHades II\\t9',
        paths:['D:/Priv/a/a.exe','D:/Priv/a/sub/x.dll','C:/Games/Publico/p.exe']},
      info:{v5:{x:1},p1:{x:2}},good:{v6:1},sagas:{s:{games:['v1','p1'],list:[{gid:'v3'},{gid:'p1'}]}}};
    const clean=acScrub(JSON.parse(JSON.stringify(dirty)));const js=JSON.stringify(clean);
    out.leaks=toks.filter(t=>js.includes(t));
    out.keepsPublic=['Publico Uno','Hades II','Otro Publico','C:/Games/Publico/p.exe','p1'].filter(t=>!js.includes(t));
    out.G=clean.G.map(g=>g.id).join(',');
    out.txt=clean.ST.txt;
    // fbSet: perfil y Lite
    await fbSet('PERFIL00001',{name:'Yo',lib:'Publico Uno\\nSecreto Mi Juego 2\\nMi Juego 2\\nHades II',top:[{n:'Mi Juego 2',h:3},{n:'Publico Uno',h:1}],now:'Ñandú Quest'});
    await fbSet('LL_X',{l:'Publico Uno\\t1\\nMi Juego 2\\t333\\nHades (2020)\\t5'},'winteer_chats');
    await fbSet('LS_X',{playing:'Hades (2020)',fr:[]},'winteer_chats');
    const D=JSON.stringify(window.FBMOCK.docs);out.fbLeaks=toks.filter(t=>D.includes(t));out.fbKeeps=['Publico Uno','Hades II'].every(t=>D.includes(t));
    // fail-closed
    ST.vlt={cifrado:'xxxx'};let blocked=false;try{await acPush('u',{a:1})}catch(e){blocked=/pausa/.test(e.message)}out.failClosed=blocked;
    return out})()""")
    for k,v in r.items():print(k,v)
    print(errs)
