'use strict';
/* Registro temporal de PES 6 y PES 2015: mira (solo lectura) la memoria del juego mientras se juega y anota qué números chicos suben de a poco
   (marcador, minuto). Con eso se ubica el marcador para poder hacer los logros. Se saca cuando esté resuelto. */
const GAMES = { 'pes6.exe': 'PES6', 'pes2015.exe': 'PES2015' };
const nameOf = (exe) => GAMES[String(exe || '').split(/[\\/]/).pop().toLowerCase()] || '';
const PS = `param([string]$name, [string]$dir, [int]$test = 0, [int]$every = 4000)
$cs = @'
using System; using System.IO; using System.IO.Compression; using System.Text; using System.Threading; using System.Diagnostics; using System.Collections.Generic; using System.Runtime.InteropServices;
public static class ML {
  [StructLayout(LayoutKind.Sequential)] struct MBI { public IntPtr Base, Alloc; public uint AProt; public IntPtr Size; public uint State, Prot, Type; }
  [DllImport("kernel32.dll", SetLastError = true)] static extern IntPtr OpenProcess(uint a, bool b, int pid);
  [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr h);
  [DllImport("kernel32.dll")] static extern IntPtr VirtualQueryEx(IntPtr h, IntPtr a, out MBI m, IntPtr n);
  [DllImport("kernel32.dll")] static extern bool ReadProcessMemory(IntPtr h, IntPtr a, [Out] uint[] b, IntPtr n, out IntPtr r);
  [DllImport("kernel32.dll")] static extern IntPtr VirtualAlloc(IntPtr a, IntPtr n, uint t, uint p);
  const long LIM = 0x100000000L; const int MAXCH = 24576; /* 1,5 GB */
  class Chunk { public uint[] v = new uint[16384]; public byte[] s = new byte[16384]; public uint ok, seen; }
  static Chunk[] C = new Chunk[65536]; static int nch = 0;
  static uint[] buf = new uint[262144];
  static MemoryStream ev = new MemoryStream(); static string D; static int seg = 0; static long nev = 0;
  static List<string> snaps = new List<string>();
  static void Log(string s) { try { File.AppendAllText(Path.Combine(D, "log.txt"), DateTime.UtcNow.ToString("o") + " " + s + "\\r\\n"); } catch (Exception) { } }
  static void Ev(uint a, int tick, int k, int o, int n) {
    if (ev.Length > 180000000) return;
    ev.WriteByte((byte)a); ev.WriteByte((byte)(a >> 8)); ev.WriteByte((byte)(a >> 16)); ev.WriteByte((byte)(a >> 24));
    ev.WriteByte((byte)tick); ev.WriteByte((byte)(tick >> 8)); ev.WriteByte((byte)k); ev.WriteByte((byte)o); ev.WriteByte((byte)n); nev++;
  }
  static void Flush() {
    if (ev.Length == 0) return;
    using (FileStream f = File.Create(Path.Combine(D, "ev-" + seg.ToString("0000") + ".gz"))) using (GZipStream g = new GZipStream(f, CompressionMode.Compress)) ev.WriteTo(g);
    seg++; ev.SetLength(0);
  }
  /* estado por dato: 0-6 = avisos de ruido, bit 7 = ya tuvo una subida */
  static void Page(Chunk c, int p, int o, uint bas, int tick) {
    uint bit = 1u << p; int q = p * 1024; uint[] v = c.v;
    c.seen |= bit;
    if ((c.ok & bit) == 0) { Array.Copy(buf, o, v, q, 1024); Array.Clear(c.s, q, 1024); c.ok |= bit; return; }
    for (int i = 0; i < 1024; i++) {
      uint a = buf[o + i], b = v[q + i]; if (a == b) continue;
      v[q + i] = a; byte s = c.s[q + i]; int z = s & 0x7f; if (z >= 4) continue;
      uint x = a ^ b; int k = (x & 0xffffff00u) == 0 ? 0 : (x & 0xffff00ffu) == 0 ? 1 : (x & 0xff00ffffu) == 0 ? 2 : (x & 0x00ffffffu) == 0 ? 3 : -1;
      uint ad = bas + (uint)((q + i) * 4);
      if (k >= 0) {
        int ob = (int)(b >> (k * 8)) & 255, nb = (int)(a >> (k * 8)) & 255, d = nb - ob;
        if (ob <= 130 && d >= 1 && d <= 3) { Ev(ad, tick, k, ob, nb); c.s[q + i] = (byte)(s | 0x80); continue; }
        if (ob <= 130 && nb == 0) { Ev(ad, tick, k | 4, ob, nb); c.s[q + i] = (byte)((z + 1) | 0x80); continue; }
      }
      if ((s & 0x80) != 0) Ev(ad, tick, 8, 0, 0);
      c.s[q + i] = (byte)(z + 1);
    }
  }
  static int Scan(IntPtr h, long mb, long me, int tick) {
    long a = 0x10000; MBI m; int pages = 0; IntPtr sz = (IntPtr)Marshal.SizeOf(typeof(MBI));
    for (int i = 0; i < 65536; i++) if (C[i] != null) C[i].seen = 0;
    while (a < LIM && VirtualQueryEx(h, (IntPtr)a, out m, sz) != IntPtr.Zero) {
      long b = m.Base.ToInt64(), n = m.Size.ToInt64(); if (n <= 0) break; long e = Math.Min(b + n, LIM); a = b + n;
      if (m.State != 0x1000 || (m.Prot & 0x700) != 0) continue; uint pr = m.Prot & 0xff; if (pr != 4 && pr != 8 && pr != 0x40 && pr != 0x80) continue;
      bool mod = b >= mb && b < me; if (m.Type != 0x20000 && !mod) continue;
      for (long x = b; x < e; ) {
        int len = (int)Math.Min(e - x, 1048576); IntPtr r;
        if (!ReadProcessMemory(h, (IntPtr)x, buf, (IntPtr)len, out r)) { x += len; continue; }
        for (int o = 0; o + 4096 <= len; o += 4096) {
          long pa = x + o; int ci = (int)(pa >> 16); Chunk c = C[ci];
          if (c == null) { if (nch >= MAXCH) continue; c = C[ci] = new Chunk(); nch++; }
          Page(c, (int)((pa >> 12) & 15), o / 4, (uint)ci << 16, tick); pages++;
        }
        x += len;
      }
    }
    for (int i = 0; i < 65536; i++) { Chunk c = C[i]; if (c == null) continue; c.ok &= c.seen; if (c.ok == 0) { C[i] = null; nch--; } }
    return pages;
  }
  static void Decay() { for (int i = 0; i < 65536; i++) { Chunk c = C[i]; if (c == null) continue; byte[] s = c.s; for (int j = 0; j < s.Length; j++) if ((s[j] & 0x7f) != 0) s[j]--; } }
  static void Snap(int tick, long mb, long me) {
    /* mapa de punteros + datos fijos del programa, para volver a encontrar el lugar en otra partida */
    string f = Path.Combine(D, "snap-" + tick.ToString("00000") + ".gz"); byte[] w = new byte[65536]; int n = 0;
    using (FileStream fs = File.Create(f)) using (GZipStream g = new GZipStream(fs, CompressionMode.Compress)) using (BinaryWriter o = new BinaryWriter(g)) {
      for (int i = 0; i < 65536; i++) {
        Chunk c = C[i]; if (c == null) continue; long ba = (long)i << 16;
        if (ba + 65536 > mb && ba < me) { o.Write((byte)1); o.Write((uint)ba); o.Write(c.ok); Buffer.BlockCopy(c.v, 0, w, 0, 65536); o.Write(w); }
        else {
          n = 0; for (int j = 0; j < 16384; j++) { uint v = c.v[j]; if (v < 0x10000 || (v & 3) != 0) continue; Chunk t = C[v >> 16]; if (t == null || (t.ok & (1u << (int)((v >> 12) & 15))) == 0) continue; w[n++] = (byte)j; w[n++] = (byte)(j >> 8); w[n++] = (byte)v; w[n++] = (byte)(v >> 8); w[n++] = (byte)(v >> 16); w[n++] = (byte)(v >> 24); if (n > 65520) break; }
          if (n > 0) { o.Write((byte)2); o.Write((uint)ba); o.Write(n); o.Write(w, 0, n); }
        }
      }
      o.Write((byte)0);
    }
    snaps.Add(f); if (snaps.Count > 6) { try { File.Delete(snaps[0]); } catch (Exception) { } snaps.RemoveAt(0); }
  }
  static Process Find(string name) { Process r = null; foreach (Process p in Process.GetProcessesByName(name)) { try { if (r == null || p.StartTime > r.StartTime) r = p; } catch (Exception) { r = p; } } return r; }
  public static int Run(string name, string dir, int every) {
    D = dir; Directory.CreateDirectory(D);
    try { Process.GetCurrentProcess().PriorityClass = ProcessPriorityClass.BelowNormal; } catch (Exception) { }
    int tick = 0; Stopwatch all = Stopwatch.StartNew(), idle = Stopwatch.StartNew(); long lastSnap = 0;
    while (all.Elapsed.TotalMinutes < 70) {
      Process p = Find(name); if (p == null) { if (idle.Elapsed.TotalSeconds > 90) break; Thread.Sleep(2000); continue; }
      IntPtr h = OpenProcess(0x410, false, p.Id);
      if (h == IntPtr.Zero) { Log("sin acceso " + Marshal.GetLastWin32Error()); return 2; }
      long mb = 0, me = 0; try { ProcessModule mm = p.MainModule; mb = mm.BaseAddress.ToInt64(); me = mb + mm.ModuleMemorySize; } catch (Exception e) { Log("modulo " + e.Message); }
      if (mb == 0) { CloseHandle(h); Thread.Sleep(2000); if (idle.Elapsed.TotalSeconds > 90) return 3; continue; }
      Log("abierto pid=" + p.Id + " base=" + mb.ToString("x") + " fin=" + me.ToString("x"));
      for (int i = 0; i < 65536; i++) C[i] = null; nch = 0;
      while (all.Elapsed.TotalMinutes < 70) {
        bool gone = false; try { gone = p.HasExited; } catch (Exception) { } if (gone) break;
        Stopwatch t = Stopwatch.StartNew(); int pg = Scan(h, mb, me, tick);
        Log("t=" + tick + " paginas=" + pg + " ms=" + t.ElapsedMilliseconds + " ev=" + nev);
        if (tick % 15 == 14) { Decay(); Flush(); }
        if (pg > 0 && all.ElapsedMilliseconds - lastSnap > 150000) { lastSnap = all.ElapsedMilliseconds; try { Snap(tick, mb, me); } catch (Exception e) { Log("snap " + e.Message); } }
        tick++; if (tick > 65000) break;
        int w = every - (int)t.ElapsedMilliseconds; Thread.Sleep(Math.Max(w, every / 4));
      }
      CloseHandle(h); Flush(); Log("cerrado"); idle.Restart();
    }
    Flush(); Log("fin"); return 0;
  }
  /* prueba propia: un dato en una direccion conocida que sube 0-1-2 y despues vuelve a 0 */
  public static int Test(string dir) {
    D = dir; Directory.CreateDirectory(D);
    IntPtr a = VirtualAlloc((IntPtr)0x30000000, (IntPtr)65536, 0x3000, 4); if (a == IntPtr.Zero) { Log("prueba: sin memoria"); return 4; }
    IntPtr h = OpenProcess(0x410, false, Process.GetCurrentProcess().Id); int pg = 0;
    int[] val = { 0, 0, 1, 1, 2, 0 };
    for (int i = 0; i < val.Length; i++) { Marshal.WriteInt32(a, 0x1234, val[i]); Marshal.WriteInt32(a, 0x40, 0x30001234); Marshal.WriteInt32(a, 0x2000, i * 7919); pg = Scan(h, 0, 0, i); }
    Decay(); Snap(5, 0, 0); Flush(); CloseHandle(h); Log("prueba ok paginas=" + pg + " ev=" + nev); return 0;
  }
}
'@
try { Add-Type -TypeDefinition $cs -ErrorAction Stop } catch { New-Item -ItemType Directory -Force $dir | Out-Null; ($_ | Out-String) | Out-File (Join-Path $dir 'error.txt'); exit 9 }
try { if ($test) { $r = [ML]::Test($dir) } else { $r = [ML]::Run($name, $dir, $every) }; exit $r } catch { ($_ | Out-String) | Out-File (Join-Path $dir 'error.txt'); exit 8 }
`;
const on = new Set();
function start(spawn, fs, path, tmp, root, exe) {
  const name = nameOf(exe); if (!name || process.platform !== 'win32' || on.has(name)) return false;
  on.add(name);
  try {
    /* se guardan las 3 últimas sesiones de cada juego */
    fs.mkdirSync(root, { recursive: true });
    fs.readdirSync(root).filter((x) => x.startsWith(name + '-')).sort().slice(0, -2).forEach((x) => { try { fs.rmSync(path.join(root, x), { recursive: true, force: true }); } catch (e) {} });
    const f = path.join(tmp, 'winteer_ml.ps1'); fs.writeFileSync(f, PS, 'utf8');
    const p = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', f, '-name', name, '-dir', path.join(root, name + '-' + Date.now())], { windowsHide: true, stdio: 'ignore' });
    p.on('exit', () => on.delete(name)); p.on('error', () => on.delete(name));
    return true;
  } catch (e) { on.delete(name); return false; }
}
module.exports = { start, nameOf, PS };
