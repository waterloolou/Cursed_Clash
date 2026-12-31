// Spirit Clash 3D for Windows: the 3D game only (the 2D game is the website), always on the fast graphics card.
// Spirit Clash 3D.exe --bench  runs bot fights and writes the frame rates to spirit-clash-speed.json in the temp folder. --bench=MAP picks a map.
const { app, BrowserWindow, shell } = require('electron'), path = require('path'), fs = require('fs');
app.commandLine.appendSwitch('force_high_performance_gpu');   // laptops: the NVIDIA/AMD card, not the built-in graphics
app.commandLine.appendSwitch('ignore-gpu-blocklist');
const arg = process.argv.find(a => a.startsWith('--bench')), bench = !!arg, map = arg && arg.slice(8);
if(bench) app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');   // keep drawing when another window is in front
app.whenReady().then(() => {
  const w = new BrowserWindow({width:1600, height:900, backgroundColor:'#000', autoHideMenuBar:true, show:false, title:'Spirit Clash 3D', webPreferences:{backgroundThrottling:false, contextIsolation:true, nodeIntegration:false, sandbox:true}});
  w.removeMenu(); w.webContents.setUserAgent(w.webContents.getUserAgent() + ' SpiritClash3D');
  w.webContents.setWindowOpenHandler(({url}) => { if(/^https:/.test(url)) shell.openExternal(url); return {action:'deny'}; });
  w.webContents.on('will-navigate', (e, url) => { if(!url.startsWith('file:')) e.preventDefault(); });
  w.webContents.on('before-input-event', (e, i) => { if(i.type==='keyDown' && (i.key==='F11' || (i.alt && i.key==='Enter'))){ w.setFullScreen(!w.isFullScreen()); e.preventDefault(); } });
  w.once('ready-to-show', () => { w.maximize(); w.show(); });
  w.loadFile(path.join(__dirname, 'game', bench ? 'city.html' : 'spirit3d.html'), map ? {query:{map}} : {}).then(async () => {
    if(!bench) return; const out = path.join(app.getPath('temp'), 'spirit-clash-speed.json'); let r;
    try{ r = await w.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname, 'city.js'), 'utf8')); }catch(e){ r = {error:String(e)}; }
    fs.writeFileSync(out, JSON.stringify(r, null, 1)); app.quit(); });
});
app.on('window-all-closed', () => app.quit());
