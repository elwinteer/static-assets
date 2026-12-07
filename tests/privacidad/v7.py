from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("""window.FBMOCK=undefined;window.__REQ=[];window.__ST={};
    window.winteerNative=new Proxy({acctStatus:async()=>({signed:true,uid:'u1',cfg:true}),acctMark:async()=>Date.now(),http:async o=>{window.__REQ.push(o);return{status:200,text:'{}'}},acctFs:async(m,r,b)=>{if(m==='PATCH'){window.__ST[r]=b;return{status:200,j:b}}return{status:404,j:null}}},{get:(t,k)=>k in t?t[k]:(async()=>({}))})
    localStorage.setItem('x','1')""")
    pg.goto('file:///home/claude/static-assets/index.html');pg.wait_for_timeout(2500)
    r=pg.evaluate("""(async()=>{const out={};
    ST.fbk='k';ST.fbp='p';
    out.selfOk=ACOK;
    ST.vlt={g:[{id:'v9',name:'Secreto Ultra',app:555}],ses:[],rv:[],x:{}};
    // transporte: cuerpo sucio directo a Firestore → bloqueado; limpio → pasa
    window.__REQ.length=0;
    const dirty=await fsHttp({url:'https://firestore.googleapis.com/v1/projects/p/databases/(default)/documents/winteer_profiles/ABC?key=k',method:'PATCH',body:JSON.stringify({fields:{now:{stringValue:'Secreto Ultra'}}})});
    const clean=await fsHttp({url:'https://firestore.googleapis.com/v1/projects/p/databases/(default)/documents/winteer_profiles/ABC?key=k',method:'PATCH',body:JSON.stringify({fields:{now:{stringValue:'Publico'}}})});
    out.dirtyStatus=dirty.status;out.cleanStatus=clean.status;out.sent=window.__REQ.length;
    const chat=await fsHttp({url:'https://firestore.googleapis.com/v1/projects/p/databases/(default)/documents/winteer_chats/pair_A_B_A?key=k',method:'PATCH',body:JSON.stringify({fields:{m:{stringValue:'hola'}}})});out.chatStatus=chat.status;
    // regresión simulada: filtro roto → autotest falla → todo se bloquea
    const real=window.acScrub;window.acScrub=o=>o;out.selfWhenBroken=acSelfTest();
    window.__REQ.length=0;const r1=await fbSet('P000000001',{name:'Yo',lib:'Publico'});out.fbSetWhenBroken=r1;out.sentWhenBroken=window.__REQ.length;
    let thr=false;try{await acPush('u1',{G:[]})}catch(e){thr=true}out.pushWhenBroken=thr;
    window.acScrub=real;out.selfRestored=acSelfTest();
    return out})()""")
    print(r,errs)
