shader_type spatial;
render_mode /*MODE*/;
#include "res://shaders/common.gdshaderinc"
// skin with light bleeding through it, woven cloth, grained leather, combed hair, wet eyes: all from the same corner data
varying vec4 vM; varying vec3 vR; varying vec3 vRN; varying vec2 vE; varying vec3 vC;
float fbm3(vec3 p){ return n3(p)*.5 + n3(p*2.1)*.3 + n3(p*4.4)*.2; }
        float weave(vec2 p){ vec2 q = p*6.2832; float o = step(.5, fract((floor(p.x) + floor(p.y))*.5)); return mix(abs(sin(q.x*.5)), abs(sin(q.y*.5)), o); }
        float surfH(int kd, vec3 r, vec2 w){ if(kd==0) return n3(r*52.)*.11 + n3(r*21.)*.07; if(kd==1) return weave(w*42.)*.055 + fbm3(r*vec3(1.3, .55, 1.3))*1.25 + n3(r*30.)*.05; if(kd==2) return n3(r*38.)*.13 + n3(r*13.)*.1 + fbm3(r*1.2)*.55; if(kd==3) return n3(r*vec3(5., 90., 5.))*.02 + fbm3(r*1.8)*.12; if(kd==4) return fbm3(r*2.4)*2.4 + n3(r*16.)*.3; if(kd==5) return n3(r*vec3(60., 1.2, 60.))*.35; if(kd==7){ vec2 s2 = vec2(w.x*7. + step(1., mod(w.y*7., 2.))*.5, w.y*7.); vec2 f = fract(s2) - .5; return (1. - dot(f, f)*2.6)*.5; } if(kd==8) return n3(r*vec3(7., 1., 7.))*4. + n3(r*20.)*.5; return 0.; }
void vertex(){ vM = CUSTOM0; vR = CUSTOM1.xyz; vRN = CUSTOM2.xyz; vE = UV; vC = COLOR.rgb*COLOR.rgb; }
void fragment(){ vec4 dc = vec4(vC, 1.); vec3 nn = normalize(NORMAL); float dist = length(VERTEX)*U;
  dc.rgb = min(dc.rgb, vec3(.8))*.72; int kd = int(vM.z + .5); vec3 an3 = abs(vRN); vec2 wv = an3.x > an3.z ? vR.zy : vR.xy; float lodP = clamp(1.4 - dist/900., 0., 1.); bool eye = kd==6 && dot(vE, vE) > 0.; float eyeRough = .06, sss = 0.; vec3 glowC = vec3(0.);
          if(kd==0){ float b = fbm3(vR*1.7), sp = smoothstep(.72, .8, n3(vR*13.)); dc.rgb *= mix(vec3(1.06,.93,.9), vec3(.95,1.02,1.03), b)*(.9 + .2*n3(vR*5.)); dc.rgb = mix(dc.rgb, dc.rgb*vec3(.72,.58,.5), sp*.22*lodP); sss = 1.; }
          else if(kd==1){ dc.rgb *= .78 + .3*fbm3(vR*1.1) + (.16*weave(wv*42.) - .08)*lodP; }
          else if(kd==2){ dc.rgb *= .75 + .4*fbm3(vR*1.9); }
          else if(kd==4){ float ck = abs(n3(vR*1.5) - .5)*2.; dc.rgb *= .55 + .7*fbm3(vR*3.); if(vM.w > 0.) glowC = vec3(1.6,.34,.05)*vM.w*.55*(1. - smoothstep(.02, .1, ck))*(.8 + .2*sin(TIME*3. + vR.y)); }
          else if(kd==5){ dc.rgb = dc.rgb*(.5 + .6*n3(vR*vec3(60., 1.2, 60.))); }
          if(eye){ bool solid = vM.w > 9.; float g = solid ? vM.w - 10. : vM.w; float d = length(vE); vec3 al = dc.rgb; float an = atan(vE.y, vE.x); if(solid){ glowC = al*g*.6; } else { float fib = .55 + .6*n3(vec3(an*9., d*9., 1.)); vec3 ir = mix(vec3(dot(al, vec3(.33))), al, .7)*.55*fib*(.65 + .7*smoothstep(.05, -.35, vE.y)); ir *= 1. - .75*smoothstep(.36, .45, d); ir = mix(vec3(.004), ir, smoothstep(.155, .18, d)); vec3 w = vec3(.72,.68,.65)*(1. - .25*smoothstep(.5, .95, d)); w = mix(w, vec3(.6,.2,.16), .16*smoothstep(.62, .75, n3(vec3(vE*12., 3.)))); dc.rgb = mix(ir, w, smoothstep(.44, .49, d))*(1. - .5*smoothstep(.12, .42, vE.y)); glowC = al*g*.12*(1. - smoothstep(.4, .47, d)); } }
          else if(kd!=4 && vM.w > 0.) glowC = dc.rgb*min(vM.w, 1.2)*.8;
  float rn = fbm3(vR*4.); float roughnessFactor = eye ? .05 : kd==0 ? .46 + .16*rn - .1*smoothstep(.55, .75, fbm3(vR*.9)) : kd==1 ? (vM.x < .5 ? .42 : .88) : kd==2 ? .38 + .25*rn : kd==3 ? .2 + .26*rn : kd==5 ? .62 : kd==7 ? .26 : vM.x;
  if(!eye){ float h0 = surfH(kd, vR, wv); vec3 sx = dFdx(VERTEX*U), sy = dFdy(VERTEX*U); vec2 dh = vec2(dFdx(h0), dFdy(h0))*(kd==0 ? .07 : kd==1 ? .11 : kd==5 ? .1 : .09)*lodP; vec3 r1 = cross(sy, nn), r2 = cross(nn, sx); float dt = dot(sx, r1); nn = normalize(abs(dt)*nn - sign(dt)*(dh.x*r1 + dh.y*r2)); }
  ALBEDO = dc.rgb; ROUGHNESS = roughnessFactor; METALLIC = kd==3 ? 1. : 0.; NORMAL = nn; EMISSION = glowC; float nv = clamp(dot(nn, VIEW), 0., 1.);
  vec3 wp = (INV_VIEW_MATRIX*vec4(VERTEX, 1.)).xyz*U; AO = sky_at(wp + vec3(0., 12., 0.)); AO_LIGHT_AFFECT = 0.;
  if(sss > 0.) BACKLIGHT = dc.rgb*vec3(.22, .07, .04); if(kd==1){ RIM = .35*(1. - nv); RIM_TINT = .8; } }
