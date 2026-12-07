from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("""window.FBMOCK={docs:{}};window.__ST={};
    window.winteerNative=new Proxy({acctStatus:async()=>({signed:true,uid:'u1',cfg:true}),acctMark:async()=>Date.now(),
     acctFs:async(m,r,b)=>{if(m==='PATCH'){window.__ST[r]=b;return{status:200,j:b}}const d=window.__ST[r];return d?{status:200,j:d}:{status:404,j:null}}},{get:(t,k)=>k in t?t[k]:(async()=>({}))})""")
    pg.goto('file:///home/claude/static-assets/index.html');pg.wait_for_timeout(2500)
    r=pg.evaluate("""(async()=>{
    G.push({id:'p1',name:'Publico Uno',hours:3,status:'Jugando'});
    ST.vlt={g:[{id:'v9',name:'Secreto Ultra',app:0,exe:'E:/Priv/s.exe',hours:5}],ses:[],rv:[],x:{}};
    ST.contam={v9:1,n:['Secreto Ultra','Publico Uno']};INFO.v9={a:1};
    await acSync('manual');
    const keys=Object.keys(window.__ST);let all='';
    for(const k of keys){const f=window.__ST[k].fields;if(f&&f.d){all+=await acUnzip(f.d.stringValue)}}
    // y una copia mala ya subida: debe limpiarse al leer
    window.__ST['users/u1/data/0']={fields:{d:{stringValue:await acZip(JSON.stringify({v:1,G:[{id:'v9',name:'Secreto Ultra'},{id:'p2',name:'Otro'}],ST:{z:{v9:1}},info:{},good:{},sagas:{}}))}}};
    window.__ST['users/u1']={fields:{n:{integerValue:'1'},ts:{integerValue:String(Date.now())}}};
    await acSync('manual');
    return {keys,leak:/v9|Secreto|E:\\/Priv/.test(all),hasPublic:/Publico Uno/.test(all),gAfter:G.map(g=>g.id).join(',')}})()""")
    print(r,errs)
