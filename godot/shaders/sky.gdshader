shader_type sky;
#include "res://shaders/common.gdshaderinc"
// what you see is painted sky, sun, stars and clouds; what lights the city is the photographed sky of the place
uniform sampler2D env : filter_linear, repeat_enable; uniform float env_k = 1.; uniform vec3 s; uniform vec3 zen; uniform vec3 hor; uniform float glow = 1.; uniform float cloud = 1.; uniform float stars = 0.;
float fb6(vec2 p){ float a = 0., k = .5; for(int i=0;i<6;i++){ a += n2(p)*k; p = p*2.07 + 3.1; k *= .5; } return a; }
void sky(){ vec3 n = normalize(EYEDIR); if(AT_CUBEMAP_PASS){ COLOR = textureLod(env, vec2(atan(n.z, n.x)*.15915494 + .5, .5 - asin(clamp(n.y, -1., 1.))*.31830989), 0.).rgb*env_k; }
  else { float y = max(n.y, 0.), m = max(dot(n, s), 0.); vec3 c = mix(hor, zen, pow(smoothstep(0., .75, y), .55)); c += (vec3(1.,.72,.42)*pow(m, 6.)*.28 + vec3(1.,.85,.6)*pow(m, 60.)*.5)*glow; { vec2 sp = n.xz/(y + .35)*190.; vec2 si = floor(sp); float sh = h2(si); c += vec3(.8,.88,1.)*step(.9935, sh)*smoothstep(.5, .1, length(fract(sp) - .5))*smoothstep(.02, .3, y)*stars*(.4 + 90.*(sh - .9935)); }
    vec2 p = n.xz/(y + .13)*1.1; float cl = fb6(p), lt = fb6(p + s.xz*.16); float a = smoothstep(.5, .74, cl)*smoothstep(.0, .12, y); vec3 cc = mix(vec3(.56,.58,.64), vec3(1.25,1.18,1.06), clamp((cl - lt)*3.2 + .62, 0., 1.)); c = mix(c, cc*cloud, a*.92); c += vec3(8.,7.,5.4)*min(1., glow)*smoothstep(.99965, .9998, m)*(1. - a); COLOR = c; } }
