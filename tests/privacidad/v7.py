# La copia automática diaria (copias-automaticas) no puede llevar nada privado. Esperado: leak False, hasPublic True
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.add_init_script("window.FBMOCK={docs:{}};window.__abk=[];window.winteerNative=new Proxy({autoBk:j=>{__abk.push(j);return Promise.resolve({ok:true})}},{get:(t,k)=>k in t?t[k]:(async()=>({}))})")
    pg.goto('file:///home/claude/static-assets/index.html');pg.wait_for_timeout(2500)
    r=pg.evaluate("""(async()=>{G.push({id:'t1',name:'Juego Publico',hours:3});
      ST.vlt={g:[{id:'v1',name:'Secreto Total',hours:9}],ses:[{g:'v1',s:1,h:1}],rv:[],x:{gg:{v1:{}},inf:{v1:{}}}};INFO.v1={d:'Secreto Total info'};GOOD.v1=1;
      G.push({id:'v1',name:'Secreto Total',hours:9});ST.otro={nombres:['Secreto Total'],ses:[{g:'v1'}]};save();
      ST.abk=0;autoBkRun();await new Promise(r=>setTimeout(r,300));const bk=__abk[0]||'';
      return {leak:/Secreto|"v1"/.test(bk),hasPublic:/Juego Publico/.test(bk)}})()""")
    print(r,errs)
