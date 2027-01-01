shader_type spatial;
render_mode cull_disabled, diffuse_lambert_wrap;
#include "res://shaders/common.gdshaderinc"
// each card is a sprig of seven leaves, cut out by sums; light shines through it and the wind moves it
varying vec3 vW; varying vec3 vC; varying float vS;
void vertex(){ vS = float(INSTANCE_ID%97); vC = COLOR.rgb; vec3 o = MODEL_MATRIX[3].xyz; float t = TIME, g = sin(t*.9 + o.x*.35 + o.z*.27)*.5 + .5; vec4 w = MODEL_MATRIX*vec4(VERTEX*vec3(2.1, 2.9, 1.), 1.); w.xyz += vec3(1., .25, .5)*(sin(t*1.7 + o.x*1.3 + o.y)*.03 + g*.05) + (w.xyz - o)*sin(t*7. + vS)*.05*g; vW = w.xyz*U; VERTEX = (inverse(MODEL_MATRIX)*w).xyz; }
void fragment(){ vec2 p = UV*2. - 1.; float d = 1.; float rib = 0.; for(int i=0;i<7;i++){ float a = float(i)*.897 + vS, l = .62 + .3*h2(vec2(float(i), vS)); vec2 u = vec2(cos(a), sin(a)), b = u*.08, q = p - b; float x = dot(q, u)/l, y = dot(q, vec2(-u.y, u.x)); float e = abs(y) - .3*sin(3.1416*pow(clamp(x, 0., 1.), .75))*l; if(x > 0. && x < 1. && e < d){ d = e; rib = abs(y); } } if(d > 0.) discard;
  vec3 c = min(vC*vec3(.62, .74, .5), vec3(.5))*(.75 + .5*h2(vec2(vS, 3.)))*(.8 + .2*smoothstep(0., .03, rib)); ALBEDO = c; ROUGHNESS = .5; SPECULAR = .35; BACKLIGHT = c*vec3(.9, 1.1, .3); NORMAL = normalize(NORMAL*.6 + (VIEW_MATRIX*vec4(0., 1., 0., 0.)).xyz*.6); AO = sky_at(vW); AO_LIGHT_AFFECT = 0.; }
