from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("window.FBMOCK={docs:{}};window.__ST={};window.winteerNative=new Proxy({acctStatus:async()=>({signed:true,uid:'u1',cfg:true}),acctMark:async()=>Date.now(),acctFs:async(m,r,b)=>{if(m==='PATCH'){window.__ST[r]=b;return{status:200,j:b}}const d=window.__ST[r];return d?{status:200,j:d}:{status:404,j:null}}},{get:(t,k)=>k in t?t[k]:(async()=>({}))})")
    pg.goto('file:///home/claude/static-assets/index.html');pg.wait_for_timeout(2500)
    r=pg.evaluate("""(async()=>{
    ST.vlt={g:[{id:'v9',name:'Secreto Ultra',app:555,exe:'E:/Priv/s.exe'}],ses:[],rv:[],x:{}};
    window.acScrub=o=>o; // filtro principal ROTO a propósito: solo queda el verificador
    const out={};
    await fbSet('P000000001',{name:'Yo',lib:'Publico Uno\\nSecreto Ultra\\nHades II',top:[{n:'Secreto Ultra'},{n:'Publico Uno'}],now:'Secreto Ultra',bio:'hola'});
    await fbSet('LS_X',{playing:'Secreto Ultra',seen:1},'winteer_chats');
    await fbSet('LL_X',{l:'Publico Uno\\t1\\nSecreto Ultra\\t555'},'winteer_chats');
    const D=JSON.stringify(window.FBMOCK.docs);out.fbLeak=/Secreto|v9|555|Priv/.test(D);out.fbKeptSafe=/hola/.test(D);
    let blocked=false;try{await acPush('u1',{G:[{id:'v9',name:'Secreto Ultra'}]})}catch(e){blocked=/pausa/.test(e.message)}out.pushBlocked=blocked;
    out.noChunk=Object.keys(window.__ST).length===0;
    return out})()""")
    print(r,errs)
