// What the rules can ask Godot for. Everything marked ScriptMember is called from js/.
using Godot; using System; using System.IO; using System.IO.Compression; using System.Runtime.InteropServices;
using Microsoft.ClearScript; using Microsoft.ClearScript.JavaScript; using Microsoft.ClearScript.V8;
namespace Spirit;
public class Host { protected readonly Main M; readonly World W; readonly V8ScriptEngine js; byte[] z, d; float[] cmd = new float[1 << 18]; readonly System.Diagnostics.Stopwatch sw = System.Diagnostics.Stopwatch.StartNew(); static double off;
	public Host(Main m, World w, V8ScriptEngine e){ M = m; W = w; js = e; }
	static float[] F(object o){ if(o is not ITypedArray<float> a) return null; var r = new float[a.Length]; a.Read(0, a.Length, r, 0); return r; } static int[] I(object o){ if(o is ITypedArray<int> a){ var r = new int[a.Length]; a.Read(0, a.Length, r, 0); return r; } if(o is ITypedArray<uint> u){ var r = new uint[u.Length]; u.Read(0, u.Length, r, 0); return MemoryMarshal.Cast<uint, int>(r).ToArray(); } return null; } protected static byte[] B(object o){ if(o is not ITypedArray a) return null; var r = new byte[a.Size]; a.ReadBytes(0, a.Size, r, 0); return r; }
	[ScriptMember] public void Log(string k, string s){ if(k == "e") GD.PrintErr(s); else GD.Print(s); } [ScriptMember] public double Now() => sw.Elapsed.TotalMilliseconds;
	[ScriptMember] public object Load(bool ses, string k) => (ses ? Main.Session : Main.Saved).TryGetValue(k, out var v) ? v : null;
	[ScriptMember] public void Save(bool ses, string k, object v){ var s = ses ? Main.Session : Main.Saved; if(v is string t) s[k] = t; else s.Remove(k); if(!ses) Store.Write(); }
	[ScriptMember] public virtual string Search => M.Search; [ScriptMember] public void Reload(string s) => M.Reload(s); [ScriptMember] public void Run(string f) => M.Run(f);
	[ScriptMember] public string Atob(string s) => System.Text.Encoding.Latin1.GetString(Convert.FromBase64String(s)); [ScriptMember] public int DataSize(string s) => (d = Convert.FromBase64String(s)).Length; [ScriptMember] public void DataFill(ITypedArray<byte> o) => o.Write(d, 0, (ulong)d.Length, 0);
	[ScriptMember] public int InflateSize(ITypedArray<byte> b){ var m = new MemoryStream(); using(var s = new ZLibStream(new MemoryStream(B(b)), CompressionMode.Decompress)) s.CopyTo(m); return (z = m.ToArray()).Length; } [ScriptMember] public void Inflate(ITypedArray<byte> o) => o.Write(z, 0, (ulong)z.Length, 0);
	[ScriptMember] public void Mouse(bool on) => Input.MouseMode = on ? Input.MouseModeEnum.Captured : Input.MouseModeEnum.Visible;
	[ScriptMember] public void Geo(int id, object p, object n, object uv, object c, object ix, object si, object sw, object m, string kind) => W.Geo(id, F(p), F(n), F(uv), F(c), I(ix), I(si), F(sw), F(m), kind);
	[ScriptMember] public void FreeGeo(int id) => W.FreeGeo(id); [ScriptMember] public void Verts(int id, int at, object v) => W.Verts(id, at, F(v));
	[ScriptMember] public void Tex(int id, object b, string o) => W.Tex(id, B(b), o); [ScriptMember] public void TexFile(int id, string key, string o) => W.TexFile(id, key, o);
	[ScriptMember] public void Mat(int id, string j) => W.Mat(id, j); [ScriptMember] public void FreeMat(int id) => W.FreeMat(id); [ScriptMember] public void Tone(int id, object v) => W.Tone(id, F(v)); [ScriptMember] public void Dome(int id, object v) => W.Dome(id, F(v));
	[ScriptMember] public void Inst(int id, int g, int m, int kind, int n, bool cast, bool nocull) => W.Inst(id, g, m, kind, n, cast, nocull); [ScriptMember] public void FreeInst(int id) => W.FreeInst(id);
	[ScriptMember] public void Multi(int id, int n, bool col, object a) => W.Multi(id, n, col, F(a)); [ScriptMember] public void Pool(int id, int n, object a) => W.Pool(id, n, F(a)); [ScriptMember] public void Ribbon(int id, int n, object p, object c, object u) => W.Ribbon(id, n, F(p), F(c), F(u));
	[ScriptMember] public void Light(int id, double x, double y, double z, double r, double g, double b, double k, double d) => W.Light(id, new Vector3((float)x, (float)y, (float)z), new Color((float)r, (float)g, (float)b), (float)k, (float)d);
	[ScriptMember] public void Cmd(ITypedArray<float> a, int n){ a.Read(0, (ulong)n, cmd, 0); W.Cmd(cmd, n); } [ScriptMember] public void Frame(object e) => W.Frame(F(e)); [ScriptMember] public void Cam(int half, object m, double fov) => W.Cam(half, F(m), (float)fov);
	[ScriptMember] public void Quality(double top, bool two) => W.Quality((float)top, two); [ScriptMember] public void Layer(int j, int i, int n, string b64) => W.Layer(j, i, n, Convert.FromBase64String(b64)); [ScriptMember] public void Layers() => W.Layers(); [ScriptMember] public void Sky(string b64, double sat) => W.Sky(Convert.FromBase64String(b64), (float)sat); [ScriptMember] public void World(string j, object vis) => W.Setup(j, B(vis)); [ScriptMember] public void Signs(string key) => W.Signs(key);
	[ScriptMember] public void Lawn(object a, double w) => W.Lawn(F(a), (float)w);
	[ScriptMember] public void Cap(int fps) => Engine.MaxFps = fps;
	[ScriptMember] public void Voice(object v) => M.Sound.Voice(F(v)); [ScriptMember] public void Music(string f, double v, bool on) => M.Sound.Music(f, (float)v, on);
	[ScriptMember] public void Hud(string s) => M.Hud.Set(s); [ScriptMember] public void Screen(string s) => M.Screens.Set(s); [ScriptMember] public void Over(string s) => M.Hud.Over(s); [ScriptMember] public virtual void Post(string s) => M.Net.FromGame(s);
}
