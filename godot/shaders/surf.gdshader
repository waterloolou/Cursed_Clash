shader_type spatial;
render_mode /*MODE*/;
#include "res://shaders/common.gdshaderinc"
// every wall, floor and roof of a map: scanned surfaces laid by world position, windows with real rooms behind them
uniform sampler2DArray diff : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray nor : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2DArray arm : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D uSign : filter_linear_mipmap_anisotropic, repeat_disable;
uniform float uTile[16]; uniform vec4 uTint[16]; uniform vec4 uRM[16]; uniform int uKind[16]; uniform float wet = 0.;
varying vec3 vSW; varying vec3 vSN; varying float vL;
void vertex(){ vSW = (MODEL_MATRIX*vec4(VERTEX, 1.)).xyz*U; vSN = NORMAL; vL = UV.x; }
void fragment(){ vec3 cam_u = CAMERA_POSITION_WORLD*U;
  vec3 gn = normalize(vSN), an = abs(gn); int ly = int(vL + .5); bool top = an.y > .7, side = !top && an.x > an.z; vec3 wx = dFdx(vSW), wy = dFdy(vSW); float tl = uTile[ly]; float lf = float(ly);
  vec2 uv = (top ? vSW.xz*vec2(1., -1.) : side ? vec2(-sign(gn.x)*vSW.z, vSW.y) : vec2(sign(gn.z)*vSW.x, vSW.y))/tl, gx = (top ? wx.xz : side ? wx.zy : wx.xy)/tl, gy = (top ? wy.xz : side ? wy.zy : wy.xy)/tl;
  vec4 sT = uTint[ly], sR = uRM[ly]; vec3 sD = textureGrad(diff, vec3(uv, lf), gx, gy).rgb, sA = textureGrad(arm, vec3(uv, lf), gx, gy).rgb;
  float big = fb(uv*tl/310. + lf*7.); sD = mix(vec3(dot(sD, vec3(.3,.59,.11))), sD, sT.a)*sT.rgb*(.82 + .36*big);
  float glassy = 0., litW = 0.; vec3 pane = vec3(0.), room = vec3(0.); float facade = 0.;
  if(sR.z > 1.5 && !top){ vec2 cell = vec2(150., 156.), p = vec2(side ? vSW.z : vSW.x, vSW.y), id = floor(p/cell), f = p - id*cell; bool shop = id.y < .5; float seed = h2(id*vec2(1.3, 2.1) + (side ? vec2(floor(vSW.x/75.), 9.) : vec2(floor(vSW.z/75.), 3.)) + lf*3.1);
    vec2 a = shop ? vec2(10., 14.) : sR.z > 2.5 ? vec2(16., 34.) : vec2(38., 40.), b = shop ? vec2(140., 118.) : sR.z > 2.5 ? vec2(134., 132.) : vec2(112., 126.); vec3 V3 = normalize(cam_u - vSW); float vn = max(dot(V3, gn), .04), su = 1.; vec2 vt = vec2(side ? V3.z : V3.x, V3.y);
    float lod = clamp(1.6 - length(cam_u - vSW)/5200., 0., 1.), rc = 13.*lod; vec2 g = f - vt/vn*rc; vec2 in0 = step(a, f)*step(f, b), in1 = step(a, g)*step(g, b);
    float ledge = !shop && f.y < a.y && f.y > a.y - 7. && f.x > a.x - 6. && f.x < b.x + 6. ? 1. : 0.; sD *= 1. + ledge*.35; float str = smoothstep(26., 0., a.y - f.y)*step(f.y, a.y)*in0.x; sD *= 1. - .22*str*h2(id + 8.);   // sill, and the dirt that runs down below it
    if(shop && f.y > 118. && f.y < 142.){ { vec3 sc = vec3(h2(id*3.), h2(id*5.), h2(id*7.)); sc = mix(vec3(dot(sc, vec3(.33))), sc, .55)*.2 + .02; float lt = f.x > 18. && f.x < 132. ? textureGrad(uSign, vec2((side ? gn.x > 0. : gn.z < 0.) ? (132. - f.x)/114. : (f.x - 18.)/114., 1. - (floor(h2(id*1.7 + (side ? 3. : 0.))*16.) + clamp((f.y - 119.)/22., .02, .98))/16.), dFdx(vec2(p.x/114., p.y/352.)), dFdy(vec2(p.x/114., p.y/352.))).r : 0.; sD = mix(sc, vec3(.75,.72,.64), lt); sA = vec3(1., .45, 0.); facade = 1.; } }
    if(in0.x*in0.y > .5){ if(in1.x*in1.y < .5){ sD *= g.y > b.y ? .35 : .6; sA.r *= .7; }
      else { vec2 e = min(g - a, b - g); float mid = abs(g.x - (a.x + b.x)*.5), tr = shop ? 99. : abs(g.y - mix(a.y, b.y, .68)); float fr = 1. - smoothstep(3.2, 4.2, min(min(e.x, e.y), min(mid + 1.2, tr + 1.4)));
        if(fr > .5){ sD = mix(vec3(.06), vec3(.42), step(.5, h2(vec2(lf, 4.)))); sA = vec3(1., .5, 0.); }
        else { facade = 1.; vec3 d3 = vec3(-vt, -vn); vec3 rs = vec3(cell.x, cell.y - 12., 190. + 90.*seed), q0 = vec3(g, 0.), t3 = (mix(vec3(0., 0., -1.), vec3(1., 1., -1.), step(vec3(0.), d3))*rs - q0)/d3; t3.z = -rs.z/d3.z; float tm = min(t3.x, min(t3.y, t3.z)); vec3 h = q0 + d3*tm; vec3 wc = mix(vec3(.62,.57,.5), vec3(.45,.5,.55), h2(id + 1.7))*(.6 + .5*h2(id*4.4));
          vec3 rc3 = tm==t3.y ? (d3.y < 0. ? vec3(.2,.13,.08)*(.6 + .5*n2(h.xz*.09)) : vec3(.75) + 3.5*step(.8, sin(h.x*.09))*step(abs(h.z + rs.z*.5), 40.)*step(.55, seed)) : wc;
          if(tm!=t3.y){ float o = step(h.y, 38. + 44.*h2(vec2(floor((tm==t3.z ? h.x : h.z)/34.), id.x + id.y*3.))); rc3 *= mix(1., .32 + .3*h2(vec2(floor(h.x/34.), 5.) + id), o); }
          if(shop){ rc3 *= 1.25; if(tm!=t3.y){ // shelves along the walls, stocked with boxes, bottles and folded cloth
              float hx = tm==t3.z ? h.x : h.z, sy = fract(h.y/24.), sn = floor(h.y/24.), it = floor(hx/(5. + 5.*h2(vec2(sn, id.x)))), r1 = h2(vec2(it, sn) + id), top2 = .35 + .5*r1; vec3 pc = mix(vec3(.42,.36,.3), vec3(h2(vec2(it, sn + 3.)), h2(vec2(it, sn + 7.)), h2(vec2(it, sn + 11.))), .3)*(.45 + .5*r1); float edge = abs(fract(hx/(5. + 5.*h2(vec2(sn, id.x)))) - .5); vec3 sh = sy < .1 ? vec3(.34,.27,.2) : sy < top2 && r1 > .16 ? pc*(edge > .44 ? .45 : 1.)*(.7 + .5*sy) : vec3(.1,.09,.08); rc3 = h.y < 96. ? sh : rc3; }
            else if(d3.y < 0.) rc3 = vec3(.34,.27,.2)*(.6 + .4*n2(vec2(h.x*.7, h.z*.05)))*(.8 + .2*step(.06, fract(h.x/9.))); }
          float dl = exp(h.z*.009), lit = step(.62, h2(id*1.9 + lf)); rc3 *= .16*dl + (shop ? .5 : .32)*lit;
          float cu = h2(id*2.7 + 5.)*46.; if(!shop && (g.x < a.x + cu || g.x > b.x - cu*.8)) rc3 = mix(vec3(.5,.47,.42), vec3(.32,.36,.42), h2(id*6.))*(.17 + .1*lit)*(.75 + .25*sin(g.x*1.1)); if(!shop && h2(id*8.1) > .6 && g.y > b.y - 60.*h2(id*9.)) rc3 = vec3(.5,.48,.44)*(.14 + .06*step(.3, fract(g.y/5.)));
          room = rc3*.9; sD = vec3(.012,.016,.02); sA = vec3(1., .04, .0); pane = (vec3(seed, h2(id*1.7), .5) - .5)*.03; } } } }
  if(sR.z > .5 && sR.z < 1.5){ vec2 q = (top ? vSW.xz : side ? vSW.zy : vSW.xy)/vec2(34., 44.), id = floor(q), f = fract(q); vec2 e = min(f, 1.-f)*vec2(34., 44.); glassy = top ? 0. : smoothstep(1.2, 2., min(e.x, e.y)); float r = h2(id + 3.7);
    sD = mix(vec3(.09,.1,.11), vec3(.012,.02,.026), glassy); sA = vec3(1., mix(.45, .035, glassy), mix(1., 0., glassy)); pane = (vec3(r, h2(id*1.7), .5) - .5)*.05*glassy; litW = glassy*step(1. - sR.w, h2(id*2.3 + 1.))*(.5 + .5*fb(f*5. + id)); }
  ALBEDO = sD; ROUGHNESS = clamp(sA.g*sR.x, .03, 1.); METALLIC = sR.y >= 0. ? sR.y : sA.b; if((sR.z > .5 && sR.z < 1.5) || facade > .5) METALLIC = sA.b;
  vec3 tn = textureGrad(nor, vec3(uv, lf), gx, gy).xyz*2. - 1.; tn.xy *= (sR.z > .5 && sR.z < 1.5 ? 0. : 1. - facade); vec3 tx = top ? vec3(1.,0.,0.) : side ? vec3(0.,0.,-sign(gn.x)) : vec3(sign(gn.z),0.,0.), ty = top ? vec3(0.,0.,-1.) : vec3(0.,1.,0.);
  // rain that has mostly dried: damp patches, and puddles lying in the low spots
  float sk = sky_at(vSW + gn*14.); if(wet > 0. && gn.y > .7 && uKind[ly]==1){ float lie = fb(vSW.xz/380.)*.68 + fb(vSW.xz/90. + 7.)*.34 - sA.g*.05, op = smoothstep(.35, .7, sk), pud = smoothstep(.60 - .11*wet, .625 - .11*wet, lie)*op, damp = smoothstep(.47 - .2*wet, .6 - .1*wet, lie)*op; ALBEDO *= mix(1., .5, damp); ROUGHNESS = mix(mix(ROUGHNESS, ROUGHNESS*.55, damp), .03, pud); tn = mix(tn, vec3(0., 0., 1.), pud*.97); SPECULAR = .5; }
  if(uKind[ly]==2){ float pa = n2(vSW.xz/85.), pb = fb(vSW.xz/23.), pc = fb(vSW.xz/700.); ALBEDO = mix(vec3(.035, .062, .016), vec3(.07, .092, .026), pa*.45 + pb*.35 + pc*.3)*(.7 + .6*n2(vSW.xz*.45)); ROUGHNESS = 1.; }
  vec3 wn = normalize(tx*tn.x + ty*tn.y + gn*max(tn.z, .2) + pane); NORMAL = normalize((VIEW_MATRIX*vec4(wn, 0.)).xyz)*(FRONT_FACING ? 1. : -1.);
  EMISSION = vec3(1., .72, .42)*litW*.9 + room; AO = sA.r*sk; AO_LIGHT_AFFECT = 0.; }
