// The line to the other player. It outlives a map change, so it runs in its own small V8 world (net3d.js, the same code as the web build).
using System; namespace Spirit;
public class Net { readonly Main M; public Net(Main m){ M = m; } public void Fresh(){} public void Pump(){} public void FromGame(string s){} }
