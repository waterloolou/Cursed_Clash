// ═══ 3D PEOPLE (Dec 29) ═══ Real rigged humans for the 3D view. people3d.js holds one anatomical body (MakeHuman, CC0), its
// body/face shapes and combat clips (KayKit, CC0). This file sculpts each fighter from a recipe, tailors clothes from the body
// surface, grows hair strand by strand, and poses the skeleton from the fight's state. One skinned mesh (one draw call) a person.
const PEOPLE3D = (() => {
  let T, B = null, D = null, ready = null; const M = typeof PEOPLE_DATA!=='undefined' ? PEOPLE_DATA : null;
  const U = {time:{value:0}}, REAL = {on:false, wrap:null};   // REAL: photographic people for the 3D city instead of the drawn look
  function load(){   // inflate once
    if(ready) return ready; T = THREE;
    return ready = (async () => {
      const raw = Uint8Array.from(atob(M.z), c => c.charCodeAt(0)); M.z = null;
      const buf = await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
      const C = {U16:Uint16Array, I16:Int16Array, U8:Uint8Array}; D = {};
      for(const k in M.idx){ const [o, n, t] = M.idx[k]; D[k] = new C[t](buf, o, n); }
      prepare(); return true; })().catch(e => { console.warn('[Spirit Clash] 3D people off:', e); return false; });
  }
  const BI = {}, JI = {};
  // per-vertex facts used for tailoring: how far along the arm/leg it is, and which part it belongs to
  function prepare(){
    M.bones.forEach((b, i) => BI[b] = i); M.joints.forEach((b, i) => JI[b] = i);
    const n = D.pos.length/3, P = Float32Array.from(D.pos, v => v/M.ps), J = Float32Array.from(D.joints, v => v/M.ps);
    const arm = new Float32Array(n).fill(-1), leg = new Float32Array(n).fill(-1), part = new Uint8Array(n);   // part: 0 torso 1 head 2 hand 3 foot 4 arm 5 leg
    const jp = k => [J[JI[k]*3], J[JI[k]*3+1], J[JI[k]*3+2]];
    const along = (p, a, b) => { let d = 0, l = 0; for(let i=0;i<3;i++){ d += (p[i]-a[i])*(b[i]-a[i]); l += (b[i]-a[i])**2; } return d/l; };
    const grp = M.bones.map(b => /^(hips|spine|chest|clav)/.test(b) ? 0 : b==='head' ? 1 : b==='neck' ? 6 : /^(hand|fing|thumb)/.test(b) ? 2 : /^(foot|toe)/.test(b) ? 3 : /arm/.test(b) ? 4 : 5);
    for(let i=0;i<n;i++){ const w = [0,0,0,0,0,0,0]; for(let k=0;k<4;k++) w[grp[D.bi[i*4+k]]] += D.bw[i*4+k];
      part[i] = w.indexOf(Math.max(...w)); const p = [P[i*3], P[i*3+1], P[i*3+2]], s = p[0] >= 0 ? 'L' : 'R';
      if(part[i]===4 || part[i]===2 || w[4] > 60){ const u = along(p, jp('uarm'+s), jp('farm'+s)), v = along(p, jp('farm'+s), jp('hand'+s)); arm[i] = part[i]===2 ? 2 + Math.max(0.01, v - 1) : u < 1 ? Math.max(0, u) : 1 + Math.max(0, Math.min(1, v)); }
      if(part[i]===5 || part[i]===3){ const u = along(p, jp('uleg'+s), jp('lleg'+s)), v = along(p, jp('lleg'+s), jp('foot'+s)); leg[i] = part[i]===3 ? 2 + 0.1 : u < 1 ? Math.max(0, u) : 1 + Math.max(0, Math.min(1, v)); } }
    const nb = Array.from({length:n}, () => new Set());
    for(let f=0;f<D.quads.length;f+=4) for(let k=0;k<4;k++){ const a = D.quads[f+k], b = D.quads[f+(k+1)%4]; if(a!==b){ nb[a].add(b); nb[b].add(a); } }
    const ear = new Uint8Array(n); { const ix = D.t_earBig_i, d = D.t_earBig_d, l = k => Math.hypot(d[k*3], d[k*3+1], d[k*3+2]); let mx = 0; for(let k=0;k<ix.length;k++) mx = Math.max(mx, l(k)); for(let k=0;k<ix.length;k++) if(l(k) > mx*0.3) ear[ix[k]] = 1; }
    B = {n, arm, leg, part, nb:nb.map(s => [...s]), ear};
  }
  // ── small helpers ──
  const lin = v => v <= 0.04045 ? v/12.92 : Math.pow((v + 0.055)/1.055, 2.4);
  const hex = h => { const v = parseInt(h.slice(1), 16); return [lin((v>>16)/255), lin((v>>8&255)/255), lin((v&255)/255)]; };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i]-v)*t), clamp = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = clamp((v-a)/(b-a), 0, 1); return v*v*(3-2*v); };
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s^s>>>15, 1|s); t = t + Math.imul(t^t>>>7, 61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  // material kinds (roughness, metalness): the shader adds each one's surface detail
  const K = {skin:[0.52,0,0], cloth:[0.86,0,1], leather:[0.46,0,2], metal:[0.28,1,3], rock:[0.8,0,4], hair:[0.6,0,5], eye:[0.05,0,6], silk:[0.42,0,1], rubber:[0.62,0,2], scale:[0.3,0.1,7], bark:[0.92,0,8]};

  // ═══ sculpt + tailor one person into a single skinned geometry ═══
  function build(rc){
    const n = B.n, P = Float32Array.from(D.pos, v => v/M.ps), J = Float32Array.from(D.joints, v => v/M.ps);
    const part0 = B.part, g = rc.g || 'm', sh = Object.assign({[g+'_avg']:1, [g+'_ideal']:0.6}, rc.shape);
    if(!rc.skinKind && !REAL.on){ const add = {eyeBig:1.15, noseN:0.8, noseW:-0.5, noseD:-0.35, noseL:-0.35, mouthW:-0.45, lipLo:-0.9, lipUp:-0.8, tri:0.45, jawN:0.35, [g+'_tall']:0.55, [g+'_thin']:rc.shape && rc.shape[g+'_big'] ? 0 : 0.38, cheekIn:0.35, chinP:0.15}; for(const k in add) sh[k] = (sh[k]||0) + add[k]; }   // anime face: large eyes, small nose and mouth, tapered jaw
    const race = rc.race || [0.34, 0.33, 0.33]; ['ca','as','af'].forEach((r, i) => sh[g+'_'+r] = race[i]);
    for(const k in sh){ const w = sh[k], ix = D['t_'+k+'_i'], dd = D['t_'+k+'_d'], dj = D['t_'+k+'_j']; if(!ix){ console.warn('shape', k); continue; }
      for(let i=0;i<ix.length;i++) for(let c=0;c<3;c++) P[ix[i]*3+c] += dd[i*3+c]/M.ds*w; for(let i=0;i<J.length;i++) J[i] += dj[i]/M.ds*w; }
    const jp = k => new T.Vector3(J[JI[k]*3], J[JI[k]*3+1], J[JI[k]*3+2]);
    const normals = X => { const N = new Float32Array(X.length); const Q = D.quads;
      for(let f=0;f<Q.length;f+=4){ const a = Q[f]*3, b = Q[f+1]*3, c = Q[f+2]*3, d = Q[f+3]*3; const ux = X[c]-X[a], uy = X[c+1]-X[a+1], uz = X[c+2]-X[a+2], vx = X[d]-X[b], vy = X[d+1]-X[b+1], vz = X[d+2]-X[b+2];
        const x = uy*vz-uz*vy, y = uz*vx-ux*vz, z = ux*vy-uy*vx; for(const i of [a,b,c,d]){ N[i] += x; N[i+1] += y; N[i+2] += z; } }
      for(let i=0;i<N.length;i+=3){ const l = Math.hypot(N[i], N[i+1], N[i+2]) || 1; N[i] /= l; N[i+1] /= l; N[i+2] /= l; } return N; };
    const N = normals(P);
    const NF = N.slice();
    // output buffers
    const o = {p:[], n:[], c:[], m:[], bi:[], bw:[], ix:[], uv:[]}; let ink = 1, eu = 1, eyeOn = false; const cnt = () => o.p.length/3;
    const vert = (x, y, z, nx, ny, nz, c, m, e, bi, bw) => { o.p.push(x, y, z); o.n.push(nx, ny, nz); o.c.push(c[0], c[1], c[2]); o.m.push(m[0], m[1], m[2], e||0); if(m===K.eye && eyeOn) o.uv.push(nx*eu, ny); else o.uv.push(m===K.eye ? 0 : ink, 0); o.bi.push(...bi); o.bw.push(...bw); };
    const own = (i) => [[D.bi[i*4], D.bi[i*4+1], D.bi[i*4+2], D.bi[i*4+3]], [D.bw[i*4], D.bw[i*4+1], D.bw[i*4+2], D.bw[i*4+3]]];
    const eyeL = jp('eyeL'), eyeR = jp('eyeR'), head = jp('head'); const eyeY = (eyeL.y + eyeR.y)/2;
    let topY = -1e9, minY = 1e9, frontZ = -1e9; for(let i=0;i<n;i++){ if(P[i*3+1] > topY) topY = P[i*3+1]; if(P[i*3+1] < minY) minY = P[i*3+1]; if(B.part[i]===1 && P[i*3+2] > frontZ) frontZ = P[i*3+2]; }
    const hr = topY - eyeY;   // eye line to crown: the head's unit
    const HC = new T.Vector3(0, eyeY + hr*0.12, eyeL.z - hr*0.75);   // middle of the skull
    const hairline = (x, y, z) => { const a = Math.abs(Math.atan2(x, z - HC.z)); const h = a < 0.75 ? 0.6 - 0.1*(a/0.75)**2 : a < 1.25 ? 0.5 - 0.62*(a-0.75)/0.5 : -0.12 - 0.56*Math.min(1, (a-1.25)/1.1); return (y - eyeY)/hr - h; };
    for(let i=0;i<n;i++) if(!REAL.on && (part0[i]===1) && !B.ear[i]){ const d = new T.Vector3(P[i*3], (P[i*3+1]-HC.y)*0.7, P[i*3+2]-HC.z).normalize(), k = 0.82; const x = N[i*3]*(1-k) + d.x*k, y = N[i*3+1]*(1-k) + d.y*k, z = N[i*3+2]*(1-k) + d.z*k, l = Math.hypot(x, y, z); NF[i*3] = x/l; NF[i*3+1] = y/l; NF[i*3+2] = z/l; }
    // ── clothes: which vertices each garment covers, how far it stands off the skin ──
    const armT = B.arm, legT = B.leg, part = B.part, waist = jp('spine').y - 0.15, crotch = jp('ulegL').y - 0.55, neckY = jp('neck').y;
    const cover = new Uint8Array(n), layers = [];
    // each garment is a field: how far (in dm) a point is inside its edge. Cloth is cut exactly where the field is 0, so hems are smooth curves
    const lim = (t, to, k) => (to - t)*k, tors = part.map(p => p===0 || p===6 ? 1 : 0);
    const G = {
      pants: s => ({f:i => part[i]===5 || part[i]===3 ? lim(legT[i], s.to ?? 1.95, 3.8) : part[i]===0 ? waist + (s.rise||0.25) - P[i*3+1] : -1, off:i => 0.09 + (s.loose||0.12)*(part[i]===5 ? 0.5 + 0.5*ss(0, 1.2, legT[i]) : 0.4), it:s.it||10}),
      top: s => { const hem = s.hem===undefined ? waist - 0.5 : waist + s.hem, col = neckY + (s.collar||-0.02); return {f:i => { const x = P[i*3], y = P[i*3+1], z = P[i*3+2]; if(armT[i] >= 0) return Math.min(1, lim(armT[i], s.sleeve ?? 1.92, 2.5)); if(!tors[i]) return part[i]===1 ? -0.5 : -1;
          let f = Math.min(y - hem, col - y + (s.collar ? 0 : Math.abs(x)*0.5)); if(s.vneck) f = Math.min(f, Math.max((neckY - s.vneck + Math.abs(x)*1.5 - y)*0.55, (0.25 - z)*1.5)); return Math.min(1, f); }, off:i => 0.13 + (s.loose||0.12)*(armT[i] >= 0 ? 0.55 + 0.35*ss(0.2, 1.6, armT[i]) : part[i]===6 ? 0.8 : 1), it:s.it||12}; },
      boots: s => ({f:i => part[i]===3 ? 1 : part[i]===5 ? Math.min(1, -lim(legT[i], s.from ?? 1.55, 3.8)) : -1, off:i => part[i]===3 ? 0.13 : 0.2 + (s.loose||0), it:22, sole:s.sole||'#15130f'}),
      gloves: s => ({f:i => part[i]===2 || armT[i] >= 0 ? Math.min(1, -lim(armT[i], s.from ?? 1.8, 2.5), s.open ? lim(armT[i], 2.55, 2.5) : 1) : -1, off:() => 0.045 + (s.loose||0), it:1}),
      belt: s => ({f:i => part[i]===0 ? (s.h||0.22) - Math.abs(P[i*3+1] - waist - (s.y||0)) : -1, off:() => s.off||0.36, it:14}),
      band: s => ({f:i => armT[i] >= 0 && part[i]!==2 ? Math.min(armT[i]-s.a, s.b-armT[i])*2.5 : -1, off:() => s.off||0.3, it:4}),
      cuff: s => ({f:i => part[i]===5 ? Math.min(legT[i]-s.a, s.b-legT[i])*3.8 : -1, off:() => s.off||0.3, it:4}),
      mask: s => ({f:i => { const y = P[i*3+1], z = P[i*3+2]; return part[i]===1 ? Math.min(eyeY - hr*(0.24 + 0.1*Math.min(1, Math.abs(P[i*3])/hr)) - y, B.ear[i] ? -0.1 : 1) : part[i]===6 ? Math.min(1, y - neckY - 0.35) : -1; }, off:() => 0.06, it:8}),
      hood: s => ({f:i => { const x = P[i*3], y = P[i*3+1], z = P[i*3+2]; return part[i]===1 ? Math.max(-1, Math.min(1, (eyeL.z - hr*0.42 - z) + Math.max(0, y - eyeY - hr*0.5)*1.6)) : part[i]===6 ? 1 : part[i]===0 ? y - neckY + 0.7 : -1; }, off:i => 0.34 + (part[i]===1 ? 0.14 : 0.12), it:16}),
    };
    for(const s of rc.wear||[]){
      if(!G[s.k]) continue; const L = G[s.k](s), F = new Float32Array(n), inc = new Uint8Array(n); for(let i=0;i<n;i++) F[i] = L.f(i);
      for(let i=0;i<n;i++) if(F[i] > 0){ inc[i] = 1; for(const j of B.nb[i]) inc[j] = 1; }   // one ring past the edge, so the cut line has cloth on both sides
      const X = new Float32Array(P); const base = (s.lay||0)*0.07;
      for(let i=0;i<n;i++) if(inc[i]){ const d = L.off(i) + base; for(let c=0;c<3;c++) X[i*3+c] += N[i*3+c]*d; }
      // relax the cloth so it hangs instead of shrink-wrapping, then keep it clear of the skin
      const Y = new Float32Array(X);
      for(let it=0; it<L.it; it++){ for(let i=0;i<n;i++) if(inc[i]){ let x = 0, y = 0, z = 0, k = 0; for(const j of B.nb[i]) if(inc[j]){ x += X[j*3]; y += X[j*3+1]; z += X[j*3+2]; k++; } if(k > 2){ Y[i*3] = X[i*3]*0.4 + x/k*0.6; Y[i*3+1] = X[i*3+1]*0.4 + y/k*0.6; Y[i*3+2] = X[i*3+2]*0.4 + z/k*0.6; } }
        for(let i=0;i<n;i++) if(inc[i]){ const min = (L.off(i) + base)*0.7; let d = 0; for(let c=0;c<3;c++) d += (Y[i*3+c]-P[i*3+c])*N[i*3+c]; const a = d < min ? min - d : 0; for(let c=0;c<3;c++) X[i*3+c] = Y[i*3+c] + N[i*3+c]*a; } }
      if(L.sole) for(let i=0;i<n;i++) if(inc[i] && P[i*3+1] < minY + 0.28) X[i*3+1] = Math.min(X[i*3+1], minY - 0.1 + (P[i*3+1]-minY)*0.3);
      for(let i=0;i<n;i++) if(F[i] > 0.1) cover[i] = 1;
      layers.push({s, F, X, L});
    }
    // ── skin ──
    const skin = hex(rc.skin||'#c99172'), lipC = rc.lips ? hex(rc.lips) : [skin[0]*0.75, skin[1]*0.42, skin[2]*0.42], hairC = hex(rc.hair ? rc.hair.c : '#1b1512'), kind = K[rc.skinKind||'skin'];
    const map = new Int32Array(n).fill(-1);
    const skinV = i => { if(map[i] >= 0) return map[i]; const x = P[i*3], y = P[i*3+1], z = P[i*3+2]; let c = skin.slice();
      if(part[i]===1){ const u = (y - eyeY)/hr, ax = Math.abs(x)/hr;
        if(!rc.skinKind){ c = mix(c, [skin[0]*1.02, skin[1]*0.7, skin[2]*0.66], 0.12*Math.exp(-(((ax-0.42)/0.17)**2 + ((u+0.34)/0.16)**2)));   // cheeks and nose tip
          const e = Math.exp(-(((ax-0.27)/0.2)**2 + ((u+0.02)/0.13)**2)); c = mix(c, c.map(v => v*0.55), 0.16*e*(z > eyeL.z ? 1 : 0)); }
        c = mix(c, lipC, ss(0.62, 0.8, D.lips[i]/255)*(rc.lips ? 0.75 : 0.4));
        const hl = hairline(x, y, z); if(rc.hair && rc.hair.s!=='bald' && !B.ear[i]) c = mix(c, hairC.map(v => v*0.6), ss(-0.05, 0.08, hl)*(rc.hair.s==='mohawk' ? 0.55 : 1));
        if(rc.beard && !B.ear[i]){ const b = ss(-0.28, -0.42, u)*ss(-0.35, 0.05, (z - HC.z)/hr)*(1 - ss(0.4, 0.7, D.lips[i]/255)); c = mix(c, hairC, b*rc.beard); } }
      if(B.ear[i]) c = mix(c, [skin[0]*1.02, skin[1]*0.72, skin[2]*0.68], 0.35);
      if(part[i]===2) c = mix(c, [skin[0], skin[1]*0.82, skin[2]*0.8], 0.3);
      if(rc.paint) c = rc.paint(c, x, y, z, i, {eyeY, hr, armT:armT[i], legT:legT[i], part:part[i]}) || c;
      const [bi, bw] = own(i); map[i] = cnt(); ink = part[i]===1 ? 0.9*(1 - ss(HC.z - 0.1, HC.z + hr*0.4, z))*(B.ear[i] ? 0.5 : 1) + (y < eyeY - hr*0.95 ? 0.4 : 0) : part[i]===2 ? 0.55 : 1; vert(x, y, z, NF[i*3], NF[i*3+1], NF[i*3+2], c, kind, rc.glowSkin||0, bi, bw); return map[i]; };
    for(let f=0;f<D.quads.length;f+=4){ const q = [D.quads[f], D.quads[f+1], D.quads[f+2], D.quads[f+3]]; if(q.every(i => cover[i])) continue; const v = q.map(skinV); o.ix.push(v[0],v[1],v[2],v[0],v[2],v[3]); }
    ink = 1; for(const {s, F, X, L} of layers){
      const NX = normals(X), mk = K[s.m||'cloth'], c0 = hex(s.c), c2 = hex(s.c2||s.c);
      // colour regions, each cut along its own smooth line: [field, colour], first match wins
      const cuts = []; if(L.sole) cuts.push([i => minY + 0.2 - P[i*3+1], hex(L.sole)]); if(s.trim) cuts.push([i => (s.trimW||0.16) - F[i], hex(s.trim)]);
      if(s.split) cuts.push([i => part[i]===0 || part[i]===6 ? Math.min(s.split*(1 + Math.max(0, P[i*3+1]-neckY+1.6)*0.35) - Math.abs(P[i*3]), P[i*3+2]) : -1, c2]);
      if(s.stripe) cuts.push([i => armT[i] >= 0 ? 0.26 - Math.abs(P[i*3+2] - jp('farmL').z*Math.min(1, armT[i]) - (armT[i] > 1 ? (jp('handL').z - jp('farmL').z)*(armT[i]-1) : 0)) - (N[i*3+1] < 0 ? 1 : 0) : legT[i] >= 0 ? 0.24 - Math.abs(P[i*3+2] - jp('ulegL').z + 0.1) - (N[i*3]*P[i*3] < 0 ? 1 : 0) : -1, hex(s.stripe)]);
      const mk1 = v => { let x=0,y=0,z=0,a=0,b=0,c=0,px=0,py=0,pz=0; const wm = new Map(); for(const [i, w] of v.w){ x += X[i*3]*w; y += X[i*3+1]*w; z += X[i*3+2]*w; a += NX[i*3]*w; b += NX[i*3+1]*w; c += NX[i*3+2]*w; px += P[i*3]*w; py += P[i*3+1]*w; pz += P[i*3+2]*w; for(let k=0;k<4;k++) if(D.bw[i*4+k]) wm.set(D.bi[i*4+k], (wm.get(D.bi[i*4+k])||0) + D.bw[i*4+k]*w); }
        const e = [...wm].sort((p, q) => q[1]-p[1]).slice(0, 4), t = e.reduce((q, w) => q + w[1], 0), bi = [0,0,0,0], bw = [0,0,0,0]; e.forEach(([k, w], i) => { bi[i] = k; bw[i] = Math.round(w/t*255); }); bw[0] += 255 - bw[0]-bw[1]-bw[2]-bw[3]; const l = Math.hypot(a, b, c)||1; return {x, y, z, n:[a/l, b/l, c/l], p:[px, py, pz], bi, bw}; };
      const cache = new Map(), emit = (v, ci, col) => { const key = v.w.length===1 ? v.w[0][0]*8 + ci : null; if(key!==null && cache.has(key)) return cache.get(key); const q = mk1(v); let c = col; if(s.check && ((Math.floor(q.p[0]*2.4 + 50) + Math.floor(q.p[1]*2.4 + 50)) & 1)) c = c2; const id = cnt(); vert(q.x, q.y, q.z, ...q.n, c, mk, s.glow||0, q.bi, q.bw); if(key!==null) cache.set(key, id); return id; };
      const val = (v, f) => { let a = 0; for(const [i, w] of v.w) a += f(i)*w; return a; };
      const mid = (a, b, t) => { const m = new Map(); for(const [i, w] of a.w) m.set(i, w*(1-t)); for(const [i, w] of b.w) m.set(i, (m.get(i)||0) + w*t); return {w:[...m]}; };
      const cut = (poly, f) => { const inn = [], out = [], d = poly.map(v => val(v, f)); if(d.every(v => v >= 0)) return [poly, null]; if(d.every(v => v < 0)) return [null, poly];
        for(let k=0;k<poly.length;k++){ const a = poly[k], b = poly[(k+1)%poly.length], da = d[k], db = d[(k+1)%poly.length]; (da >= 0 ? inn : out).push(a); if((da >= 0)!==(db >= 0)){ const m = mid(a, b, da/(da-db)); inn.push(m); out.push(m); } } return [inn, out]; };
      const face = (poly, ci, col) => { if(!poly || poly.length < 3) return; const v = poly.map(p => emit(p, ci, col)); for(let k=1;k<v.length-1;k++) o.ix.push(v[0], v[k], v[k+1]); };
      const f0 = i => F[i];
      for(let f=0;f<D.quads.length;f+=4){ const q = [D.quads[f], D.quads[f+1], D.quads[f+2], D.quads[f+3]]; if(q.every(i => F[i] < 0)) continue; let poly = (q[2]===q[3] ? q.slice(0, 3) : q).map(i => ({w:[[i, 1]]})); const whole = q.every(i => F[i] >= 0); if(!whole) poly = cut(poly, f0)[0]; if(!poly || poly.length < 3) continue;
        if(!whole) for(let k=0;k<poly.length;k++){ const a = poly[k], b = poly[(k+1)%poly.length]; if(Math.abs(val(a, f0)) < 1e-5 && Math.abs(val(b, f0)) < 1e-5){   // turned-in hem, so the cloth has thickness
          const hc = s.trim ? hex(s.trim) : c0, st = cnt(); for(const v of [a, b]){ const m = mk1(v); vert(m.x, m.y, m.z, ...m.n, hc, mk, 0, m.bi, m.bw); vert(m.p[0], m.p[1], m.p[2], ...m.n, hc.map(c => c*0.3), mk, 0, m.bi, m.bw); } o.ix.push(st, st+1, st+3, st, st+3, st+2); } }
        let rest = poly; cuts.forEach(([fn, col], ci) => { if(!rest) return; const [a, b] = cut(rest, fn); face(a, ci+1, col); rest = b; }); face(rest, 0, c0); }
    }
    // ── coat tails, robes, skirts: a draped ring hanging from the waist, following the legs ──
    for(const s of rc.wear||[]) if(s.k==='skirt'){
      const y0 = waist + (s.y ?? 0.1), y1 = y0 + (jp('footL').y - y0)*s.len, R = 10, A = 56, slit = s.slit||0, c0 = hex(s.c), c1 = hex(s.c2||s.c), mk = K[s.m||'cloth'];
      const rad = Array.from({length:R+1}, () => new Float32Array(A+1)); const cz = jp('hips').z + 0.45;
      for(let i=0;i<n;i++){ if(part[i]!==0 && part[i]!==5) continue; const y = P[i*3+1]; if(y > y0 + 0.3 || y < y1 - 0.4) continue; const x = P[i*3], z = P[i*3+2] - cz, r = Math.hypot(x, z), a = (Math.atan2(x, z)/(Math.PI*2) + 1)%1*A, k = clamp(Math.round((y0-y)/(y0-y1)*R), 0, R);
        for(let d=-2;d<=2;d++){ const j = ((Math.round(a)+d)%A + A)%A; rad[k][j] = Math.max(rad[k][j], r*(1-Math.abs(d)*0.04)); } }
      for(let k=0;k<=R;k++){ for(let j=0;j<A;j++){ let r = Math.max(rad[k][j], k ? rad[k-1][j]*(0.985) : 0.9); rad[k][j] = r; } for(let q=0;q<3;q++){ const t = rad[k].slice(); for(let j=0;j<A;j++) rad[k][j] = Math.max(t[j], (t[(j+A-1)%A]+t[j]*2+t[(j+1)%A])/4); } rad[k][A] = rad[k][0]; }
      const st = cnt(), rr = (k, j) => rad[k][j] + (s.off||0.32) + (s.flare||0.6)*(k/R)**1.3*(1 + 0.22*Math.cos(j/A*Math.PI*2*(s.folds||9)));
      for(let k=0;k<=R;k++) for(let j=0;j<=A;j++){ const t = k/R, sl = slit*(0.35 + t), a = slit ? sl + j/A*(Math.PI*2 - 2*sl) : j/A*Math.PI*2, jj = a/(Math.PI*2)*A, j0 = Math.floor(jj)%A, r = rr(k, j0)*(1-jj+Math.floor(jj)) + rr(k, (j0+1)%A)*(jj-Math.floor(jj)), y = y0 + (y1-y0)*t, x = Math.sin(a)*r, z = Math.cos(a)*r + cz;
        const dr = (rr(k, (j+1)%A) - rr(k, (j+A-1)%A))/(4*Math.PI/A)/r; const nx = Math.sin(a) - dr*Math.cos(a), nz = Math.cos(a) + dr*Math.sin(a), nl = Math.hypot(nx, nz);
        const L = ss(-0.9, 0.9, x), kn = ss(jp('llegL').y + 0.8, jp('llegL').y - 1.2, y), leg = ss(0, 0.35, t)*(s.stiff ? 0.35 : 0.8);
        const w = [1-leg, leg*L*(1-kn*0.7), leg*(1-L)*(1-kn*0.7), leg*kn*0.7]; const b = w.map(v => Math.round(v*255)); b[0] += 255 - b[0]-b[1]-b[2]-b[3];
        vert(x, y, z, nx/nl, 0.05, nz/nl, (k===R || (slit && (j===0 || j===A))) && s.trim ? hex(s.trim) : s.pan && Math.abs(((a+Math.PI)%(Math.PI*2))-Math.PI) < s.pan ? c1 : c0, mk, 0, [BI.hips, BI.ulegL, BI.ulegR, x > 0 ? BI.llegL : BI.llegR], b); }
      for(let k=0;k<R;k++) for(let j=0;j<A;j++){ const a = st + k*(A+1) + j, b = a + A + 1; o.ix.push(a, b, b+1, a, b+1, a+1); }
    }
    // ── solid pieces (armour, horns, weapons…): any three.js shape, placed in rest pose and carried by one bone ──
    const solid = (geo, bone, c, m, e) => { geo = geo.index ? geo : geo; const pa = geo.attributes.position, na = geo.attributes.normal, s = cnt(), cc = hex(c), bi = [BI[bone], 0, 0, 0], bw = [255, 0, 0, 0];
      for(let i=0;i<pa.count;i++) vert(pa.getX(i), pa.getY(i), pa.getZ(i), na.getX(i), na.getY(i), na.getZ(i), cc, K[m||'metal'], e||0, bi, bw);
      if(geo.index) for(const i of geo.index.array) o.ix.push(s + i); else for(let i=0;i<pa.count;i++) o.ix.push(s + i); };
    // ── eyes: the iris is drawn in the shader (uv = where on the eyeball), so its edges stay crisp ──
    eyeOn = true; for(const [sd, c] of [['L', eyeL], ['R', eyeR]]){ const r = (rc.eyeR||0.16)*hr*(rc.eyeR ? 1/hr*1.2 : 1), st = cnt(), A = 26, R = 14, iris = hex(rc.eye||'#5a3a20'); eu = 1;
      for(let k=0;k<=R;k++) for(let j=0;j<=A;j++){ const t = k/R*Math.PI*0.6, a = j/A*Math.PI*2, nx = Math.sin(t)*Math.cos(a), ny = Math.sin(t)*Math.sin(a), nz = Math.cos(t);
        vert(c.x + nx*r, c.y + ny*r, c.z + 0.02 + nz*r, nx, ny, nz, iris, K.eye, rc.eyeSolid ? 10 + (rc.eyeGlow||0) : (rc.eyeGlow||0) + 0.001, [BI.head,0,0,0], [255,0,0,0]); }
      for(let k=0;k<R;k++) for(let j=0;j<A;j++){ const a = st + k*(A+1) + j, b = a + A + 1; o.ix.push(a, b, b+1, a, b+1, a+1); } }
    eyeOn = false; ink = 0;
    if(!rc.noLash){ const m2 = new Map(); for(let f=0;f<D.lash.length;f+=4){ const v = [0,1,2,3].map(k => { const i = D.lash[f+k]; if(!m2.has(i)){ m2.set(i, cnt()); vert(P[i*3], P[i*3+1], P[i*3+2], 0, 0.3, 0.95, [0.012,0.009,0.008], K.hair, 0, [BI.head,0,0,0], [255,0,0,0]); } return m2.get(i); }); if((f/4)%2===0) o.ix.push(v[0],v[1],v[2],v[0],v[2],v[3]); } }
    // ── strands: brows, beard, hair ──
    const R = rng(rc.seed||7), hx = [BI.head,0,0,0], hw = [255,0,0,0];
    const strand = (pts, nor, w0, c, tip, chestT, thick = 0.45) => { const st = cnt(), L = pts.length; for(let k=0;k<L;k++){ const a = pts[Math.max(0,k-1)], b = pts[Math.min(L-1,k+1)], d = new T.Vector3().subVectors(b, a).normalize(), s = new T.Vector3().crossVectors(d, nor[k]).normalize(), w = w0*(1 - Math.pow(k/(L-1), 1.7)*0.97), cc = mix(c, tip, k/(L-1)); const nn = new T.Vector3().crossVectors(s, d).normalize(); if(nn.dot(nor[k]) < 0) nn.negate();
        const q = chestT ? ss(neckY + 0.4, neckY - 1.6, pts[k].y)*0.8 : 0, bw = q ? [Math.round(255*(1-q)), 255-Math.round(255*(1-q)), 0, 0] : hw, bi = q ? [BI.head, BI.chest, 0, 0] : hx;
        for(const e of [-1, 0, 1]){ const v = pts[k].clone().addScaledVector(s, e*w).addScaledVector(nn, e===0 ? w*thick : 0), m = nn.clone().addScaledVector(s, e*0.9).normalize(); vert(v.x, v.y, v.z, m.x, m.y, m.z, cc, K.hair, rc.hair && rc.hair.glow||0, bi, bw); } }
      for(let k=0;k<L-1;k++) for(const e of [0, 1]){ const a = st + k*3 + e; o.ix.push(a, a+3, a+4, a, a+4, a+1); } };
    ink = 0; const face = []; for(let i=0;i<n;i++) if(part[i]===1 && N[i*3+2] > 0.1 && P[i*3+2] > HC.z) face.push(i);
    const onFace = (x, y) => { let b = -1, bd = 1e9; for(const i of face){ const d = (P[i*3]-x)**2 + (P[i*3+1]-y)**2; if(d < bd){ bd = d; b = i; } } return b; };
    if(!rc.noBrow){ const bc = rc.brow ? hex(rc.brow) : hairC.map(v => v*0.7), th = (rc.browT||1)*(REAL.on ? 0.62 : 1); for(const s of [-1, 1]){ const pts = [], nr = []; for(let k=0;k<=8;k++){ const t = k/8, x = s*hr*(0.1 + 0.43*t), y = eyeY + hr*(0.225 + 0.075*Math.sin(t*2.3) - 0.03*t + (rc.browA ?? 0.05)*(t-0.3)), i = onFace(x, y); pts.push(new T.Vector3(x, y, P[i*3+2] + 0.03)); nr.push(new T.Vector3(s*0.15, 0.1, 1).normalize()); } strand(pts, nr, hr*0.034*th, bc, bc, false, 0.05); } }
    if(!rc.noLash && !REAL.on){ const m = {L:new Map(), R:new Map()}; for(const i of D.lash){ const x = P[i*3], y = P[i*3+1], sd = x > 0 ? 'L' : 'R', e = sd==='L' ? eyeL : eyeR; if(y < e.y + 0.02) continue; const k = Math.round((x-e.x)/hr*22), o2 = m[sd].get(k); if(o2===undefined || P[o2*3+1] > y) m[sd].set(k, i); }
      for(const sd of 'LR'){ const l = [...m[sd].entries()].sort((a, b) => a[0]-b[0]).map(e => e[1]); if(sd==='R') l.reverse(); if(l.length < 4) continue; const pts = l.map(i => new T.Vector3(P[i*3], P[i*3+1] + hr*0.012, P[i*3+2] + 0.02)), q = pts[pts.length-1]; pts.push(new T.Vector3(q.x + (sd==='L' ? 1 : -1)*hr*0.06, q.y + hr*0.035, q.z - hr*0.05)); pts.reverse(); strand(pts, pts.map(() => new T.Vector3(sd==='L' ? 0.2 : -0.2, 0.2, 1).normalize()), hr*0.026, [0.006,0.005,0.008], [0.006,0.005,0.008], false, 0.05); } }
    if(rc.hair && rc.hair.s!=='bald'){ const H = rc.hair, tipC = hex(H.tip||H.c), S = [];
      for(let f=0;f<D.quads.length;f+=4){ const q = [D.quads[f], D.quads[f+1], D.quads[f+2], D.quads[f+3]]; if(q.some(i => part[i]!==1 || B.ear[i])) continue; const c = [0,1,2].map(a => q.reduce((s, i) => s + P[i*3+a], 0)/4); if(hairline(c[0], c[1], c[2]) < 0 || (c[1] < eyeY + hr*0.12 && c[2] > HC.z - hr*0.45)) continue;
        const ax = P[q[2]*3]-P[q[0]*3], ay = P[q[2]*3+1]-P[q[0]*3+1], az = P[q[2]*3+2]-P[q[0]*3+2], bx = P[q[3]*3]-P[q[1]*3], by = P[q[3]*3+1]-P[q[1]*3+1], bz = P[q[3]*3+2]-P[q[1]*3+2]; S.push([q, Math.hypot(ay*bz-az*by, az*bx-ax*bz, ax*by-ay*bx), c]); }
      let tot = 0; S.forEach(s => s[3] = tot += s[1]); ink = 0.42; const crew = H.s==='crew', N1 = Math.round((H.n||1500)*(crew ? 0.55 : H.s==='afro' ? 0.4 : REAL.on ? 0.62 : 0.2)), LW = crew ? 1.5 : H.s==='afro' ? 2.2 : REAL.on ? 1.9 : 4.6, tuft = Array.from({length:64}, () => [R()-0.5, R()-0.5, R()]), tail = new T.Vector3(0, eyeY + hr*(H.ty ?? 0.35), HC.z - hr*1.05);
      if(H.s==='wild' || H.s==='long') tail.y = eyeY;
      const st = {short:{l:0.42,g:1.1,up:0.35,w:1.1}, crew:{l:0.13,g:0,up:1,w:0.8}, spiky:{l:0.85,g:0.05,up:1.1,w:1.7}, back:{l:0.75,g:0.5,up:0.12,w:1.1,b:1}, long:{l:H.len||3.4,g:5,up:0.15,w:1.3}, bob:{l:1.6,g:4.2,up:0.15,w:1.3}, afro:{l:0.8,g:0,up:1,w:1.2,curl:1}, pony:{l:0.8,g:0,up:0.05,w:1,tail:1}, bun:{l:0.8,g:0,up:0.05,w:1,tail:1}, mohawk:{l:0.8,g:0,up:1.4,w:1.4}, wild:{l:2.3,g:2.6,up:0.3,w:1.7,b:1}, curtain:{l:1.05,g:3.2,up:0.35,w:1.2}}[H.s];
      for(let k=0;k<N1;k++){ const r = R()*tot; let a = 0, z = S.length-1; while(a < z){ const m = (a+z)>>1; if(S[m][3] < r) a = m+1; else z = m; } const q = S[a][0], u = R(), v = R(), w = [(1-u)*(1-v), u*(1-v), u*v, (1-u)*v];
        const p = new T.Vector3(), nn = new T.Vector3(); q.forEach((i, m) => { p.x += P[i*3]*w[m]; p.y += P[i*3+1]*w[m]; p.z += P[i*3+2]*w[m]; nn.x += N[i*3]*w[m]; nn.y += N[i*3+1]*w[m]; nn.z += N[i*3+2]*w[m]; }); nn.normalize();
        if(H.s==='mohawk' && Math.abs(p.x) > hr*0.17) continue;
        const front = ss(HC.z, HC.z + hr*0.8, p.z), side = p.x >= (H.part ?? 0.12)*hr ? 1 : -1, len = hr*st.l*(H.len && H.s!=='long' ? H.len : 1)*(0.72 + 0.5*R())*(H.s==='long' ? 1/hr*1 : 1);
        const d = nn.clone().multiplyScalar(st.up);
        if(st.b) d.add(new T.Vector3(side*0.1, 0.25*front, -1)); else if(H.s==='short') d.add(new T.Vector3(side*0.55, 0.15, front > 0.5 ? 0.25 : -0.45)); else if(H.s==='spiky') d.add(new T.Vector3((R()-0.5)*0.7, 0.55, -0.35 + (R()-0.5)*0.5)); else if(H.s==='long' || H.s==='bob' || H.s==='curtain') d.add(new T.Vector3(side*(0.55 + 0.6*front), 0.1, -0.35*(1-front) - (H.s==='curtain' ? 0.1 : 0.3)*front)); else if(H.s==='mohawk') d.set((R()-0.5)*0.25, 1, -0.35);
        if(st.tail) d.add(tail.clone().sub(p).normalize().multiplyScalar(2));
        d.normalize(); const SEG = H.s==='crew' ? 2 : H.s==='long' || H.s==='wild' ? 11 : 7, pts = [p.clone().addScaledVector(nn, -0.02)], nr = [nn.clone()], c = p.clone(), step = st.tail ? tail.distanceTo(p)/SEG : len/SEG, lift = hr*0.05*(1 + R()*(H.vol||1.4));
        for(let i=1;i<=SEG;i++){ if(st.tail) d.copy(tail).sub(c).normalize(); else d.y -= st.g*0.16*(1 + i*0.12); if(st.curl){ d.x += (R()-0.5)*1.1; d.y += (R()-0.5)*1.1; d.z += (R()-0.5)*1.1; } d.x += (R()-0.5)*0.07; d.z += (R()-0.5)*0.07; d.normalize(); c.addScaledVector(d, step);
          // stay outside the skull, then outside the neck and shoulders
          const e = c.clone().sub(HC), rx = hr*0.79, ry = hr*0.95, rz = hr*1.0, q2 = Math.hypot(e.x/rx, e.y/ry, e.z/rz), m = 1 + lift/hr; if(q2 < m) c.copy(e.multiplyScalar(m/q2)).add(HC);
          if(c.z > HC.z + hr*0.35 && c.y < eyeY + hr*0.34){ const need = hr*(0.6 + 0.12*R()), sg = p.x >= (H.part ?? 0.12)*hr ? 1 : -1; if(c.x*sg < need) c.x += (sg*need - c.x)*0.6; }   // locks fall beside the face, not over the eyes
          if(c.y < eyeY - hr*0.6){ const cx = c.x, cz = c.z - (HC.z - 0.25), rr = Math.hypot(cx, cz), need = hr*(0.62 + 0.55*ss(eyeY - hr*0.9, eyeY - hr*2.1, c.y)); if(rr < need){ c.x = cx*need/rr; c.z = cz*need/rr + HC.z - 0.25; } if(c.z > HC.z + hr*0.3) c.z = HC.z + hr*0.3; }
          pts.push(c.clone()); nr.push(c.clone().sub(HC).normalize()); }
        const sh = 0.7 + 0.6*R(); strand(pts, nr, hr*0.026*LW*st.w*(H.w||1)*(0.7 + 0.6*R()), hairC, tipC, H.s==='long', 0.6); }
      if(H.s==='bun'){ const g2 = new T.SphereGeometry(hr*0.36, 14, 10); g2.translate(tail.x, tail.y, tail.z - hr*0.12); solid(g2, 'head', H.c, 'hair'); }
      if(H.s==='pony'){ for(let k=0;k<46;k++){ const a = R()*6.28, r = Math.sqrt(R())*hr*0.1, L = (H.len||3)*(0.75 + 0.35*R()), pts = [], nr = []; for(let i=0;i<=9;i++){ const t = i/9, sp = 1 + 1.5*Math.sin(Math.min(1, t*1.4)*Math.PI)*0.9; pts.push(new T.Vector3(Math.cos(a)*r*sp, tail.y + Math.sin(a)*r*sp*0.6 + hr*0.18*Math.sin(t*3) - L*t*t*0.95, tail.z - hr*0.55*Math.sin(Math.min(1, t*1.6)*1.57) - Math.sin(a)*r*sp)); nr.push(new T.Vector3(Math.cos(a), 0.2, -Math.sin(a) - 0.4).normalize()); }
          const sh = 0.7 + 0.6*R(); strand(pts, nr, hr*0.11*(0.7 + 0.6*R()), hairC, tipC, true, 0.6); } } }
    ink = 1; if(rc.beardLen){ for(let k=0;k<150;k++){ const x = (R()-0.5)*hr*1.05, y = eyeY - hr*(0.72 + 0.5*R()), i = onFace(x, y); if(D.lips[i] > 120) continue; const nn = new T.Vector3(N[i*3], N[i*3+1], N[i*3+2]), p = new T.Vector3(P[i*3], P[i*3+1], P[i*3+2]), pts = [p]; for(let q=1;q<=4;q++) pts.push(p.clone().addScaledVector(nn, q*0.035*rc.beardLen).add(new T.Vector3(0, -q*0.07*rc.beardLen, 0))); strand(pts, pts.map(() => nn), hr*0.06, hairC, hairC); } }
    const fz = (x, y) => { let z = -1e9; for(let i=0;i<n;i++) if((part[i]===0 || part[i]===5) && Math.abs(P[i*3]-x) < 0.4 && Math.abs(P[i*3+1]-y) < 0.35) z = Math.max(z, P[i*3+2]); return z; };
    const ctx = {T, jp, fz, solid, eyeY, hr, HC, topY, minY, waist, neckY, frontZ, strand, R, hex, P, N, onFace, box:(w, h, d, x, y, z, rx, ry, rz) => { const g2 = roundBox(w, h, d); g2.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx||0, ry||0, rz||0)), new T.Vector3(1,1,1))); return g2; },
      at:(g2, x, y, z, rx, ry, rz) => g2.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx||0, ry||0, rz||0)), new T.Vector3(1,1,1)))};
    if(rc.extra) rc.extra(ctx);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(o.uv, 2)); geo.setAttribute('aMat', new T.Float32BufferAttribute(o.m, 4));
    geo.setAttribute('skinIndex', new T.Uint8BufferAttribute(o.bi, 4)); geo.setAttribute('skinWeight', new T.Uint8BufferAttribute(o.bw, 4, true)); geo.setIndex(o.ix);
    // ── skeleton: every bone unrotated at rest, so a bone's world rotation is simply "how it turned from the rest pose" ──
    const bones = M.bones.map(b => { const x = new T.Bone(); x.name = b; return x; }), jw = M.bones.map(b => jp(b));
    bones.forEach((b, i) => { const p = M.parent[i]; if(p >= 0){ bones[p].add(b); b.position.copy(jw[i]).sub(jw[p]); } else b.position.copy(jw[i]); });
    const mesh = new T.SkinnedMesh(geo, material()); mesh.add(bones[0]); mesh.updateMatrixWorld(true); mesh.bind(new T.Skeleton(bones)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    if(REAL.on){ mesh.material = realMat(); } else { const line = new T.SkinnedMesh(geo, inkMat()); line.bind(mesh.skeleton, mesh.bindMatrix); line.frustumCulled = false; mesh.add(line); }   // ink outline: the same body, inside out and slightly swollen
    const align = {}; for(const s of 'LR'){ for(const [a, b] of [['uarm','farm'],['farm','hand'],['uleg','lleg'],['lleg','foot']]){ const dr = jp(b+s).sub(jp(a+s)).normalize(); align[a+s] = new T.Quaternion().setFromUnitVectors(dr, new T.Vector3(...M.tdir[a+s]).normalize()); } align['hand'+s] = align['farm'+s]; }
    const tall = topY - minY, scale = 78/tall*Math.sqrt(tall/16.7)*(rc.size||1);
    return {mesh, bones, align, scale, hipY:jw[0].y - minY, minY, foot:jp('footL').y - minY, toe:jp('toeL').y - minY, tris:o.ix.length/3};
  }
  // skin with light bleeding through it, woven cloth, grained leather, combed hair, wet eyes: all from the same vertex data
  let _real; function realMat(){ if(_real) return _real; const m = new T.MeshStandardMaterial({vertexColors:true, side:T.DoubleSide, roughness:1, metalness:0});
    const ex = s => { s.uniforms.uPT = U.time; s.vertexShader = 'attribute vec4 aMat; varying vec4 vM; varying vec3 vR, vRN; varying vec2 vE;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vM = aMat; vR = position; vRN = normal; vE = uv;');
      s.fragmentShader = `varying vec4 vM; varying vec3 vR, vRN; varying vec2 vE; uniform float uPT; ${NOISE}
        float fbm3(vec3 p){ return n3(p)*.5 + n3(p*2.1)*.3 + n3(p*4.4)*.2; }
        float weave(vec2 p){ vec2 q = p*6.2832; float o = step(.5, fract((floor(p.x) + floor(p.y))*.5)); return mix(abs(sin(q.x*.5)), abs(sin(q.y*.5)), o); }
        float surfH(int kd, vec3 r, vec2 w){ if(kd==0) return n3(r*52.)*.11 + n3(r*21.)*.07; if(kd==1) return weave(w*42.)*.055 + fbm3(r*vec3(1.3, .55, 1.3))*1.25 + n3(r*30.)*.05; if(kd==2) return n3(r*38.)*.13 + n3(r*13.)*.1 + fbm3(r*1.2)*.55; if(kd==3) return n3(r*vec3(5., 90., 5.))*.02 + fbm3(r*1.8)*.12; if(kd==4) return fbm3(r*2.4)*2.4 + n3(r*16.)*.3; if(kd==5) return n3(r*vec3(60., 1.2, 60.))*.35; if(kd==7){ vec2 s2 = vec2(w.x*7. + step(1., mod(w.y*7., 2.))*.5, w.y*7.); vec2 f = fract(s2) - .5; return (1. - dot(f, f)*2.6)*.5; } if(kd==8) return n3(r*vec3(7., 1., 7.))*4. + n3(r*20.)*.5; return 0.; }\n` + s.fragmentShader
        .replace('#include <map_fragment>', `diffuseColor.rgb = min(diffuseColor.rgb, vec3(.8))*.72; int kd = int(vM.z + .5); vec3 an3 = abs(vRN); vec2 wv = an3.x > an3.z ? vR.zy : vR.xy; float lodP = clamp(1.4 - length(vViewPosition)/900., 0., 1.); bool eye = kd==6 && dot(vE, vE) > 0.; float eyeRough = .06, sss = 0.; vec3 glowC = vec3(0.);
          if(kd==0){ float b = fbm3(vR*1.7), sp = smoothstep(.72, .8, n3(vR*13.)); diffuseColor.rgb *= mix(vec3(1.06,.93,.9), vec3(.95,1.02,1.03), b)*(.9 + .2*n3(vR*5.)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(.72,.58,.5), sp*.22*lodP); sss = 1.; }
          else if(kd==1){ diffuseColor.rgb *= .78 + .3*fbm3(vR*1.1) + (.16*weave(wv*42.) - .08)*lodP; }
          else if(kd==2){ diffuseColor.rgb *= .75 + .4*fbm3(vR*1.9); }
          else if(kd==4){ float ck = abs(n3(vR*1.5) - .5)*2.; diffuseColor.rgb *= .55 + .7*fbm3(vR*3.); if(vM.w > 0.) glowC = vec3(1.6,.34,.05)*vM.w*.55*(1. - smoothstep(.02, .1, ck))*(.8 + .2*sin(uPT*3. + vR.y)); }
          else if(kd==5){ diffuseColor.rgb = diffuseColor.rgb*(.5 + .6*n3(vR*vec3(60., 1.2, 60.))); }
          if(eye){ bool solid = vM.w > 9.; float g = solid ? vM.w - 10. : vM.w; float d = length(vE); vec3 al = diffuseColor.rgb; float an = atan(vE.y, vE.x); if(solid){ glowC = al*g*.6; } else { float fib = .55 + .6*n3(vec3(an*9., d*9., 1.)); vec3 ir = mix(vec3(dot(al, vec3(.33))), al, .7)*.55*fib*(.65 + .7*smoothstep(.05, -.35, vE.y)); ir *= 1. - .75*smoothstep(.36, .45, d); ir = mix(vec3(.004), ir, smoothstep(.155, .18, d)); vec3 w = vec3(.72,.68,.65)*(1. - .25*smoothstep(.5, .95, d)); w = mix(w, vec3(.6,.2,.16), .16*smoothstep(.62, .75, n3(vec3(vE*12., 3.)))); diffuseColor.rgb = mix(ir, w, smoothstep(.44, .49, d))*(1. - .5*smoothstep(.12, .42, vE.y)); glowC = al*g*.12*(1. - smoothstep(.4, .47, d)); } }
          else if(kd!=4 && vM.w > 0.) glowC = diffuseColor.rgb*min(vM.w, 1.2)*.8;`)
        .replace('#include <roughnessmap_fragment>', `float rn = fbm3(vR*4.); float roughnessFactor = eye ? .05 : kd==0 ? .46 + .16*rn - .1*smoothstep(.55, .75, fbm3(vR*.9)) : kd==1 ? (vM.x < .5 ? .42 : .88) : kd==2 ? .38 + .25*rn : kd==3 ? .2 + .26*rn : kd==5 ? .62 : kd==7 ? .26 : vM.x;`)
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = kd==3 ? 1. : 0.;')
        .replace('#include <normal_fragment_maps>', `if(!eye){ float h0 = surfH(kd, vR, wv); vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec2 dh = vec2(dFdx(h0), dFdy(h0))*(kd==0 ? .07 : kd==1 ? .11 : kd==5 ? .1 : .09)*lodP; vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); normal = normalize(abs(dt)*normal - sign(dt)*(dh.x*r1 + dh.y*r2)); }`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += glowC;')
        .replace('#include <opaque_fragment>', `if(sss > 0. ){ float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); vec3 irr = reflectedLight.directDiffuse/max(diffuseColor.rgb, vec3(.02)); float l = dot(irr, vec3(.33)); outgoingLight += diffuseColor.rgb*vec3(1.,.28,.14)*(.12*l*(1. - nv) + .1*smoothstep(.0, .6, l)*smoothstep(1.6, .4, l)); }
          if(kd==1){ float nv = clamp(dot(normal, normalize(vViewPosition)), 0., 1.); outgoingLight += diffuseColor.rgb*pow(1. - nv, 3.)*(reflectedLight.indirectDiffuse + reflectedLight.directDiffuse)*.3/max(diffuseColor.rgb, vec3(.03)); }   // fuzz on the edge of cloth
          #include <opaque_fragment>`); };
    if(REAL.wrap) REAL.wrap(m, Object.assign(ex, {key:'person'})); else { m.onBeforeCompile = ex; m.customProgramCacheKey = () => 'person'; } return _real = m; }
  let _rb; function roundBox(w, h, d){ const s = new T.Shape(), r = Math.min(w, h, d)*0.18, x = w/2-r, y = h/2-r; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); const g = new T.ExtrudeGeometry(s, {depth:Math.max(0.001, d-2*r), bevelSize:r, bevelThickness:r, bevelSegments:3, curveSegments:1}); g.translate(0, 0, -(d-2*r)/2); return g; }

  // ═══ cel shading ═══ Two flat tones with a hard edge, a cool shadow colour, a thin rim light, drawn eyes, a hair shine band and
  // graphic metal reflections. The stage sets the light: uLit/uShade tint the two tones, uKey is the key light's strength.
  Object.assign(U, {lit:{value:null}, shade:{value:null}, key:{value:3}, rim:{value:null}, line:{value:1}});
  const NOISE = `float h3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz+33.33); return fract((p.x+p.y)*p.z); }
        float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z); }`;
  let _mat, _ink; function material(){
    if(_mat) return _mat; U.lit.value = new T.Color(1,1,1); U.shade.value = new T.Color(0.46,0.42,0.62); U.rim.value = new T.Color(0.75,0.85,1);
    const m = _mat = new T.MeshStandardMaterial({vertexColors:true, side:T.DoubleSide, roughness:1, metalness:0});
    m.onBeforeCompile = s => { s.uniforms.uT = U.time; s.uniforms.uLit = U.lit; s.uniforms.uShade = U.shade; s.uniforms.uKey = U.key; s.uniforms.uRim = U.rim;
      s.vertexShader = 'attribute vec4 aMat; varying vec4 vM; varying vec3 vR; varying vec2 vE;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vM = aMat; vR = position; vE = uv;');
      s.fragmentShader = `varying vec4 vM; varying vec3 vR; varying vec2 vE; uniform float uT, uKey; uniform vec3 uLit, uShade, uRim;
        ${NOISE}
        float edge(float t, float v){ float w = max(fwidth(v), .004); return smoothstep(t - w, t + w, v); }\n` + s.fragmentShader
        .replace('#include <opaque_fragment>', `{
          int kd = int(vM.z + .5); vec3 al = diffuseColor.rgb, V2 = normalize(vViewPosition); float nv = clamp(dot(normal, V2), 0., 1.);
          vec3 irr = reflectedLight.directDiffuse/max(al, vec3(.004)); float l = max(irr.r, max(irr.g, irr.b))*3.14159/uKey;
          float wob = kd==1 || kd==2 ? (n3(vR*vec3(2.2,1.1,2.2)) - .5)*.34 : kd==5 ? (n3(vR*vec3(6.,1.2,6.)) - .5)*.2 : 0.;   // cloth folds and hair clumps break up the shadow line
          float lit = edge(.3, l + wob), deep = 1. - edge(.02, l + wob*.7 + nv*.25);
          vec3 tone = mix(uShade, uLit, lit); if(kd==0) tone = mix(uShade*vec3(1.28,.98,.95), uLit, lit); tone *= 1. - .28*deep*(1.-lit)*(kd==0 ? .3 : 1.);
          vec3 c = al*tone + al*max(vec3(0.), irr*3.14159/uKey - 1.1)*.6;                       // strong moving lights still brighten and tint
          vec3 vr = reflect(-V2, normal);
          if(kd==3){ float b = edge(.12, vr.y) - edge(.55, vr.y)*.55; c = al*mix(uShade*.75, uLit*1.9, clamp(b*(.35+.65*lit), 0., 1.)) + uLit*edge(.93, vr.y*.75 + nv*.25)*.5; }
          if(kd==2 || kd==7) c += al*uLit*edge(.8, vr.y*.6 + nv*.4)*lit*(kd==7 ? 1.1 : .5);
          if(kd==5){ float hb = abs(normal.y - .52 + .1*(n3(vR*vec3(9.,.5,9.)) - .5)); c += (al*2.2 + .05)*uLit*(1. - edge(.075, hb))*lit*.55; }
          if(kd==4){ float ck = abs(n3(vR*1.5) - .5)*2.; c *= .75 + .5*step(.5, n3(vR*2.6)); if(vM.w > 0.) c = mix(c, vec3(1.,.3,.04)*vM.w*.55, 1. - edge(.075, ck)); else c *= .45 + .55*edge(.05, ck); }
          if(kd==8) c *= .6 + .4*edge(.42, n3(vR*vec3(7.,1.2,7.)));
          if(kd==6 && dot(vE, vE) > 0. ){ bool solid = vM.w > 9.; float g = solid ? vM.w - 10. : vM.w; vec2 e = vE; float d = length(e*vec2(1., .82));
            vec3 w = vec3(.92,.93,.97)*mix(.62, 1., 1. - edge(.2, e.y)); vec3 ir = al*(.55 + 1.5*smoothstep(.3, -.45, e.y)); ir = mix(ir, al*.22, edge(.47, d)); ir = mix(vec3(.012), ir, edge(.2, d));
            c = solid ? al : mix(ir, w, edge(.56, d)); c *= mix(uShade*1.3, uLit, .7); c += (solid ? al : (1. - edge(.56, d))*al)*g*.6;
            if(!solid) c = mix(c, vec3(1.4), 1. - edge(.13, length((e - vec2(-.2, .24))*vec2(1., .8)))); }
          else if(kd!=4 && vM.w > 0.) c += al*vM.w;
          float rim = edge(.66, 1. - nv)*edge(-.1, normal.y*.6 + normal.x*.4)*(kd==6 || kd==4 ? 0. : 1.); c += uRim*(al*.8 + .03)*rim*(.35 + .4*lit);
          outgoingLight = c; }
          #include <opaque_fragment>`); };
    return m;
  }
  function inkMat(){
    if(_ink) return _ink; const m = _ink = new T.MeshBasicMaterial({vertexColors:true, side:T.BackSide});
    m.onBeforeCompile = s => { s.uniforms.uLine = U.line;
      s.vertexShader = 'attribute vec4 aMat; uniform float uLine;\n' + s.vertexShader.replace('#include <project_vertex>', `
        vec3 on = normalize(normalMatrix*objectNormal); float wd = aMat.z > 5.5 && aMat.z < 6.5 ? 0. : uv.x;
        vec4 mvPosition = modelViewMatrix*vec4(transformed, 1.); mvPosition.xyz += on*wd*uLine*clamp(-mvPosition.z*.0016, .16, .9); gl_Position = projectionMatrix*mvPosition;`);
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = diffuseColor.rgb*.1 + vec3(.004,.003,.007);\n #include <opaque_fragment>'); };
    return m;
  }

  // ═══ animation: clips are stored as "how each bone turned from the T-pose", so they fit any body ═══
  const CB = M ? M.clipBones : []; const _q = () => new THREE.Quaternion();
  function sample(clip, t, loop, out){   // t in clip-lengths (0–1)
    const [n] = M.clips[clip], q = D['c_'+clip], h = D['h_'+clip], S = CB.length; let f = (loop ? ((t%1)+1)%1 : clamp(t, 0, 1))*(n-1); const a = Math.floor(f), b = Math.min(n-1, a+1), u = f-a;
    for(let k=0;k<S;k++){ const i = (a*S+k)*4, j = (b*S+k)*4; let x = q[i], y = q[i+1], z = q[i+2], w = q[i+3], X = q[j], Y = q[j+1], Z = q[j+2], V = q[j+3]; if(x*X+y*Y+z*Z+w*V < 0){ X=-X; Y=-Y; Z=-Z; V=-V; } out.q[k].set(x+(X-x)*u, y+(Y-y)*u, z+(Z-z)*u, w+(V-w)*u).normalize(); }
    for(let c=0;c<3;c++) out.h[c] = (h[a*3+c] + (h[b*3+c]-h[a*3+c])*u)/8000; }
  const pose = () => ({q:CB.map(_q), h:[0,0,0]});
  class Person {
    constructor(rc){ Object.assign(this, build(rc)); this.rc = rc; this.root = new T.Group(); this.root.add(this.mesh); this.mesh.scale.setScalar(this.scale); this.cur = pose(); this.nxt = pose(); this.clip = null; this.t = 0; this.fade = 1; this.yaw = 0; this.fist = [0.5, 0.5]; this.W = M.bones.map(_q); this.tmp = _q();
      // curl: the line the knuckles turn about. thumb: the way a held shaft points. palm: where it sits. All in the hand's own space
      this.curl = {}; this.thumb = {}; this.palm = {}; for(const s of 'LR'){ const A = this.bones[BI['fingA'+s]].position, d = A.clone().normalize(), c = this.curl[s] = d.clone().cross(this.bones[BI['fingB'+s]].position).normalize(); this.thumb[s] = c.clone().multiplyScalar(s==='L' ? -1 : 1); this.palm[s] = A.clone().multiplyScalar(0.8).addScaledVector(c.clone().cross(d), A.length()*0.28); } }
    // play: clip name, speed in clip-lengths a second, or an exact time (at) when the game drives the motion
    play(clip, dt, {rate, at, loop = true, blend = 0.12, restart} = {}){
      if(this.clip!==clip || restart){ this.from = this.from || pose(); if(this.clip){ this.cur.q.forEach((q, k) => this.from.q[k].copy(q)); this.from.h = this.cur.h.slice(); this.fade = 0; } this.clip = clip; this.t = 0; this.blend = blend; }
      this.t = at===undefined ? this.t + dt*(rate || 1/M.clips[clip][1]) : at; this.fade = Math.min(1, this.fade + dt/Math.max(0.01, this.blend||0.12));
      sample(clip, this.t, loop && at===undefined, this.nxt); const u = this.fade >= 1 ? 1 : this.fade*this.fade*(3-2*this.fade);
      this.cur.q.forEach((q, k) => u >= 1 || !this.from ? q.copy(this.nxt.q[k]) : q.copy(this.from.q[k]).slerp(this.nxt.q[k], u)); for(let c=0;c<3;c++) this.cur.h[c] = u >= 1 || !this.from ? this.nxt.h[c] : this.from.h[c] + (this.nxt.h[c]-this.from.h[c])*u; }
    // aim: point an arm along a direction in body space (x right-to-left, y up, z forward), blended by w
    aim(side, dir, w, bend = 0){ (this.aims = this.aims||[]).push([side, dir, w, bend]); }
    solve(ground = true){
      const W = this.W, cq = this.cur.q, get = n => cq[CB.indexOf(n)], al = this.align; const set = (n, q, a) => { W[BI[n]].copy(q); if(a) W[BI[n]].multiply(a); };
      for(const n of ['hips','spine','chest','head']) set(n, get(n)); W[BI.neck].copy(get('chest')).slerp(get('head'), 0.5);
      for(const s of 'LR'){ for(const n of ['uarm','farm','hand','uleg','lleg','foot','toe']) set(n+s, get(n+s), al[n+s]); }
      if(!this.raw) for(const s of 'LR'){ const r = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1).applyQuaternion(W[BI.chest]), s==='L' ? -0.3 : 0.3); for(const n of ['uarm','farm','hand']) W[BI[n+s]].premultiply(r); }
      for(const [s, d, w, bend] of this.aims||[]){ const v = new T.Vector3(...d).normalize(), rest = new T.Vector3(...M.tdir['uarm'+s]), q = new T.Quaternion().setFromUnitVectors(rest, v); const e = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -bend); for(const n of ['uarm','farm','hand']){ const t = q.clone(); if(n!=='uarm' && bend) t.premultiply(e); t.multiply(al[n+s]); W[BI[n+s]].slerp(t, w); } } this.aims = null;
      for(const s of 'LR'){ // the collarbone follows a raised arm a little; fingers curl into a fist
        W[BI['clav'+s]].copy(W[BI.chest]).slerp(W[BI['uarm'+s]].clone().multiply(al['uarm'+s].clone().invert()), 0.18);
        const f = this.fist[s==='L' ? 0 : 1], ax = this.curl[s], h = W[BI['hand'+s]]; const c = a => new T.Quaternion().setFromAxisAngle(ax, a);
        W[BI['fingA'+s]].copy(h).multiply(c(f*1.35)); W[BI['fingB'+s]].copy(h).multiply(c(f*2.9)); W[BI['thumb'+s]].copy(h).multiply(c(f*0.7)); }
      const inv = this.tmp; M.bones.forEach((b, i) => { const p = M.parent[i]; if(p < 0) this.bones[i].quaternion.copy(W[i]); else this.bones[i].quaternion.copy(inv.copy(W[p]).invert()).multiply(W[i]); });
      const hip = this.bones[0], h = this.cur.h; hip.position.set(h[0]*this.hipY, this.hipY*(1 + h[1]), h[2]*this.hipY);
      // plant the lower foot on the floor (bodies differ from the clip's proportions)
      if(ground){ let lo = 1e9; for(const s of 'LR'){ const p = new T.Vector3().copy(hip.position); for(const [a, b] of [['hips','uleg'+s],['uleg'+s,'lleg'+s],['lleg'+s,'foot'+s]]) p.add(this.bones[BI[b]].position.clone().applyQuaternion(W[BI[a]])); const t = this.bones[BI['toe'+s]].position.clone().applyQuaternion(W[BI['foot'+s]]).add(p); lo = Math.min(lo, p.y - this.foot, t.y - this.toe); } hip.position.y -= typeof ground==='number' ? lo*ground : lo; }
      this.root.updateMatrixWorld(true); }
    hand(s, out){ return out.setFromMatrixPosition(this.bones[BI['fingA'+s]].matrixWorld); }
    dispose(){ this.mesh.geometry.dispose(); this.mesh.skeleton.dispose(); }
  }
  return {load, build, Person, K, U, REAL, BI, CB, sample, pose, get ok(){ return !!B; }, M, realMat};
})();
