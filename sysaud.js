/* Audio del sistema para compartir pantalla, sin lo que reproduce WINTER.
   La captura común de Windows ("loopback") toma todo lo que suena en la PC, incluida la voz del amigo en la llamada: del otro lado se escuchaba a sí mismo.
   Acá se le pide a Windows (10 2004 o posterior) el sonido de todos los programas menos el del proceso de audio de WINTER, así la voz nunca entra en la transmisión.
   Se excluye solo ese proceso y no todo WINTER: los juegos abiertos desde el launcher son hijos suyos y quedarían mudos. */
const RATE = 48000, HEAD = 'WTAU1\n';
const CS = `using System;using System.IO;using System.Runtime.InteropServices;using System.Threading;
namespace WtAu{
[ComImport,Guid("94ea2b94-e9cc-49e0-c0ff-ee64ca8f5b90"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IAgile{}
[ComImport,Guid("72A22D78-CDE4-431D-B8CC-843A71199B6D"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IOp{[PreserveSig]int GetActivateResult(out int hr,[MarshalAs(UnmanagedType.IUnknown)]out object unk);}
[ComImport,Guid("41D949AB-9862-444A-80F6-C261334DA5EB"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IDone{[PreserveSig]int ActivateCompleted(IOp op);}
[ComImport,Guid("1CB9AD4C-DBFA-4c32-B178-C2F568A703B2"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface IClient{
[PreserveSig]int Initialize(int mode,uint flags,long dur,long per,IntPtr fmt,IntPtr ses);
[PreserveSig]int GetBufferSize(out uint n);
[PreserveSig]int GetStreamLatency(out long l);
[PreserveSig]int GetCurrentPadding(out uint n);
[PreserveSig]int IsFormatSupported(int mode,IntPtr fmt,IntPtr res);
[PreserveSig]int GetMixFormat(out IntPtr fmt);
[PreserveSig]int GetDevicePeriod(out long a,out long b);
[PreserveSig]int Start();
[PreserveSig]int Stop();
[PreserveSig]int Reset();
[PreserveSig]int SetEventHandle(IntPtr h);
[PreserveSig]int GetService([In,MarshalAs(UnmanagedType.LPStruct)]Guid iid,[MarshalAs(UnmanagedType.IUnknown)]out object o);}
[ComImport,Guid("C8ADBD64-E71E-48a0-A4DE-185C395CD317"),InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]public interface ICap{
[PreserveSig]int GetBuffer(out IntPtr data,out uint frames,out uint flags,out ulong pos,out ulong qpc);
[PreserveSig]int ReleaseBuffer(uint frames);
[PreserveSig]int GetNextPacketSize(out uint frames);}
[ComVisible(true)]public class Done:IDone,IAgile{public ManualResetEvent Ev=new ManualResetEvent(false);public int Hr=-1;public object Obj;
public int ActivateCompleted(IOp op){try{int h;object o;int r=op.GetActivateResult(out h,out o);Hr=r<0?r:h;Obj=o;}catch(Exception e){Hr=Marshal.GetHRForException(e);}Ev.Set();return 0;}}
public static class Rec{
[DllImport("Mmdevapi.dll",ExactSpelling=true)]static extern int ActivateAudioInterfaceAsync([MarshalAs(UnmanagedType.LPWStr)]string path,[In,MarshalAs(UnmanagedType.LPStruct)]Guid iid,IntPtr prm,IDone done,out IOp op);
static int code=1;
static void Ck(int hr,string w){if(hr<0)throw new Exception(w+" 0x"+hr.ToString("X8"));}
public static int Run(int pid,int owner){Thread t=new Thread(delegate(){try{Go(pid,owner);code=0;}catch(Exception e){try{Console.Error.WriteLine("ERR "+e.Message);}catch(Exception){}code=2;}});t.SetApartmentState(ApartmentState.MTA);t.IsBackground=true;t.Priority=ThreadPriority.AboveNormal;t.Start();t.Join();return code;}
static void Go(int pid,int owner){
System.Diagnostics.Process own=System.Diagnostics.Process.GetProcessById(owner);
IntPtr ap=Marshal.AllocHGlobal(12);Marshal.WriteInt32(ap,0,1);Marshal.WriteInt32(ap,4,pid);Marshal.WriteInt32(ap,8,1);
IntPtr pv=Marshal.AllocHGlobal(32);for(int i=0;i<32;i++)Marshal.WriteByte(pv,i,0);
Marshal.WriteInt16(pv,0,(short)65);Marshal.WriteInt32(pv,8,12);Marshal.WriteIntPtr(pv,8+IntPtr.Size,ap);
Done d=new Done();IOp op;Ck(ActivateAudioInterfaceAsync("VAD\\\\Process_Loopback",typeof(IClient).GUID,pv,d,out op),"activar");
if(!d.Ev.WaitOne(5000))throw new Exception("sin respuesta");Ck(d.Hr,"activacion");GC.KeepAlive(op);
IClient c=(IClient)d.Obj;
IntPtr f=Marshal.AllocHGlobal(18);Marshal.WriteInt16(f,0,(short)1);Marshal.WriteInt16(f,2,(short)2);Marshal.WriteInt32(f,4,${RATE});Marshal.WriteInt32(f,8,${RATE * 4});Marshal.WriteInt16(f,12,(short)4);Marshal.WriteInt16(f,14,(short)16);Marshal.WriteInt16(f,16,(short)0);
Ck(c.Initialize(0,0x88060000u,200000,0,f,IntPtr.Zero),"iniciar");
AutoResetEvent ev=new AutoResetEvent(false);Ck(c.SetEventHandle(ev.SafeWaitHandle.DangerousGetHandle()),"evento");
object so;Ck(c.GetService(typeof(ICap).GUID,out so),"servicio");ICap cap=(ICap)so;Ck(c.Start(),"arrancar");
Stream o=Console.OpenStandardOutput();byte[] hd=System.Text.Encoding.ASCII.GetBytes("WTAU1\\n");o.Write(hd,0,hd.Length);o.Flush();
byte[] b=new byte[${RATE * 4}];int chk=Environment.TickCount;
while(true){ev.WaitOne(200);uint n;
while(cap.GetNextPacketSize(out n)>=0&&n>0){IntPtr p;uint fr,fl;ulong x,y;Ck(cap.GetBuffer(out p,out fr,out fl,out x,out y),"leer");int len=(int)fr*4;if(len>b.Length)b=new byte[len];
if((fl&2u)!=0)Array.Clear(b,0,len);else Marshal.Copy(p,b,0,len);cap.ReleaseBuffer(fr);o.Write(b,0,len);}
o.Flush();if(unchecked(Environment.TickCount-chk)>1500){chk=Environment.TickCount;if(own.HasExited)return;}}
}}}`;
const script = (pid, owner) => "$ErrorActionPreference='Stop';$ProgressPreference='SilentlyContinue'\n$c=@'\n" + CS + "\n'@\nAdd-Type -TypeDefinition $c\nexit [WtAu.Rec]::Run(" + (pid | 0) + ',' + (owner | 0) + ')';
/* Windows 10 2004 (19041) es el primero que permite excluir un programa */
const supported = (rel, plat) => plat === 'win32' && (() => { const m = /^(\d+)\.\d+\.(\d+)/.exec(String(rel)); return !!m && +m[1] >= 10 && +m[2] >= 19041; })();
const audioPid = (metrics) => { const m = (metrics || []).find((x) => x && x.type === 'Utility' && /audio/i.test((x.serviceName || '') + ' ' + (x.name || ''))); return m ? m.pid : 0; };
/* separa el encabezado y entrega siempre muestras completas (4 bytes: dos canales de 16 bits) */
function splitter(onReady, onPcm) {
  let ready = false, rest = Buffer.alloc(0);
  return (d) => {
    let b = rest.length ? Buffer.concat([rest, d]) : d;
    if (!ready) { const i = b.indexOf(HEAD, 0, 'latin1'); if (i < 0) { rest = b.length > 4096 ? b.subarray(b.length - 16) : b; return; } ready = true; b = b.subarray(i + HEAD.length); onReady(); }
    const n = b.length - (b.length % 4); rest = Buffer.from(b.subarray(n)); if (n) onPcm(b.subarray(0, n));
  };
}
/* un solo proceso de captura; start() responde si quedó andando */
function make({ spawn, metrics, rel, plat, pid, log, onPcm, wait }) {
  let cur = null, bad = 0;
  const stop = () => { const c = cur; cur = null; if (c) { clearInterval(c.iv); clearTimeout(c.to); try { c.p.kill(); } catch (e) {} c.done(false); } };
  const start = () => {
    if (cur) return cur.pr;
    if (bad >= 2 || !supported(rel, plat)) return Promise.resolve(false);
    const ap = audioPid(metrics()); if (!ap) { log && log('sin proceso de audio'); return Promise.resolve(false); }
    let p; try { p = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-WindowStyle', 'Hidden', '-EncodedCommand', Buffer.from(script(ap, pid), 'utf16le').toString('base64')], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { bad++; return Promise.resolve(false); }
    const c = { p, ap, ok: false, err: '' }; let res; c.pr = new Promise((r) => { res = r; }); c.done = (v) => { if (res) { const f = res; res = null; f(v); } };
    const sp = splitter(() => { if (cur === c) { c.ok = true; bad = 0; clearTimeout(c.to); log && log('en marcha'); c.done(true); } }, (b) => { if (cur === c) onPcm(b); });
    p.stdout.on('data', sp); if (p.stderr) p.stderr.on('data', (d) => { if (c.err.length < 600) c.err += String(d); });
    const fin = () => { if (cur !== c) return; cur = null; clearInterval(c.iv); clearTimeout(c.to); log && log('terminó ' + (/ERR [^\r\n]*/.exec(c.err) || [c.err.slice(0, 200)])[0]); const was = c.ok; if (!was) bad++; c.done(false); if (was) onPcm(null); };
    p.on('error', fin); p.on('exit', fin);
    c.to = setTimeout(() => { if (cur === c && !c.ok) { bad++; log && log('demoró demasiado'); stop(); } }, wait || 9000);
    /* si el proceso de audio se reinicia, hay que excluir al nuevo */
    c.iv = setInterval(() => { if (cur !== c || !c.ok) return; const n = audioPid(metrics()); if (n && n !== c.ap) { log && log('cambió el proceso de audio'); stop(); start(); } }, 3000);
    cur = c; return c.pr;
  };
  return { start, stop, on: () => !!(cur && cur.ok) };
}
module.exports = { script, supported, audioPid, splitter, make, RATE, HEAD };
