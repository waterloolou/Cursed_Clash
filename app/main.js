// Spirit Clash for Windows: the same game in its own window, always on the fast graphics card.
// Spirit Clash.exe --bench  runs bot fights on every stage and writes the frame rates to spirit-clash-speed.json in the temp folder.
const { app, BrowserWindow, shell } = require('electron'), path = require('path'), fs = require('fs');
app.commandLine.appendSwitch('force_high_performance_gpu');   // laptops: the NVIDIA/AMD card, not the built-in graphics
app.commandLine.appendSwitch('ignore-gpu-blocklist');
const bench = (process.argv.find(a => a.startsWith('--bench'))||'').replace(/^--bench=?/, m => m ? 'bench' : '').replace(/^bench(?=diag|city)/, '');
if(bench) app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');   // keep drawing when another window is in front
app.whenReady().then(() => {
  const w = new BrowserWindow({width:1600, height:900, backgroundColor:'#000', autoHideMenuBar:true, show:false, title:'Spirit Clash', webPreferences:{backgroundThrottling:false, contextIsolation:true, nodeIntegration:false, sandbox:true}});
  w.removeMenu(); w.webContents.setUserAgent(w.webContents.getUserAgent() + ' SpiritClashApp');
  w.webContents.setWindowOpenHandler(({url}) => { if(/^https:/.test(url)) shell.openExternal(url); return {action:'deny'}; });
  w.webContents.on('will-navigate', (e, url) => { if(!url.startsWith('file:')) e.preventDefault(); });
  w.webContents.on('before-input-event', (e, i) => { if(i.type==='keyDown' && (i.key==='F11' || (i.alt && i.key==='Enter'))){ w.setFullScreen(!w.isFullScreen()); e.preventDefault(); } });
  w.once('ready-to-show', () => { w.maximize(); w.show(); });
  w.loadFile(path.join(__dirname, 'game', bench==='city' ? 'city.html' : 'index.html'), bench ? {query:{view:'3p'}} : {}).then(async () => {
    if(!bench) return; const out = path.join(app.getPath('temp'), 'spirit-clash-speed.json'); let r;
    try{ if(bench!=='city') await w.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname, 'arena.js'), 'utf8') + ';0'); r = await w.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname, bench + '.js'), 'utf8')); }catch(e){ r = {error:String(e)}; }
    fs.writeFileSync(out, JSON.stringify(r, null, 1)); app.quit(); });
});
app.on('window-all-closed', () => app.quit());
