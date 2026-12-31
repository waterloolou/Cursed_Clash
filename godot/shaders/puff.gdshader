shader_type spatial;
render_mode unshaded, shadows_disabled, blend_premul_alpha, depth_draw_never, cull_disabled, skip_vertex_transform;
#include "res://shaders/common.gdshaderinc"
// smoke, dust and fire from the baked fluid simulation, lit by the sun every frame
uniform sampler2D L : filter_linear_mipmap; uniform sampler2D B : filter_linear_mipmap; uniform sampler2D H : filter_linear_mipmap; uniform vec3 sunC; uniform vec3 amb; uniform vec3 sun;
varying vec2 vUv; varying vec4 vB; varying vec4 vC; varying vec3 vL; varying vec3 vW; varying float vZ; varying float vF;
void vertex(){ vec4 a = vec4(MODEL_MATRIX[0][0], MODEL_MATRIX[1][0], MODEL_MATRIX[2][0], MODEL_MATRIX[3][0]), b = vec4(MODEL_MATRIX[0][1], MODEL_MATRIX[1][1], MODEL_MATRIX[2][1], MODEL_MATRIX[3][1]), c = vec4(MODEL_MATRIX[0][2], MODEL_MATRIX[1][2], MODEL_MATRIX[2][2], MODEL_MATRIX[3][2]); vB = b; vC = c; float s = sin(b.w), k = cos(b.w); vec2 p = VERTEX.xy; vUv = p; vec4 q = VIEW_MATRIX*vec4(a.xyz/U, 1.); vec2 r = mat2(vec2(k, s), vec2(-s, k))*p*a.w; q.xy += r/U; vec3 sv = (VIEW_MATRIX*vec4(sun, 0.)).xyz; vL = vec3(k*sv.x + s*sv.y, -s*sv.x + k*sv.y, sv.z); vW = a.xyz; vZ = -q.z*U; vF = ((INV_VIEW_MATRIX*q).y*U - COLOR.r*1000.)/(a.w*.55); VERTEX = q.xyz; NORMAL = vec3(0., 0., 1.); }
vec2 tile(float f, vec2 uv){ float i = floor(f), y = floor(i/8.); vec2 q = (vec2(i - y*8., 7. - y) + (uv*.5 + .5)*.985 + .0075)/8.; return vec2(q.x, 1. - q.y); }
void fragment(){ float f = clamp(vB.x, 0., 62.9), k = fract(f); vec2 u = tile(f, vUv), v = tile(f + 1., vUv); vec3 h = mix(texture(H, u).rgb, texture(H, v).rgb, k); float al = h.r*vB.y*smoothstep(16., 150., vZ)*smoothstep(0., 1., vF); if(al < .004) discard;
  vec3 p = mix(texture(L, u).rgb, texture(L, v).rgb, k), n = mix(texture(B, u).rgb, texture(B, v).rgb, k); vec3 w = vL*vL; float li = (vL.x > 0. ? p.r : n.r)*w.x + (vL.y > 0. ? p.g : n.g)*w.y + (vL.z > 0. ? p.b : n.b)*w.z; float sh = smoothstep(.45, .8, sky_at(vW + vec3(0., 20., 0.))); float am = (p.r + p.g*1.5 + p.b + n.r + n.g*.5 + n.b)/6.;
  vec3 c = vC.rgb*(sunC*li*sh*.52 + mix(amb*.24, amb*.75, sh)*am); float t = h.g*vB.z; vec3 fire = vec3(1.,.32,.05)*pow(max(t, 0.), 1.4)*7. + vec3(1.,.72,.3)*pow(max(t - .36, 0.), 2.)*60.; c += mix(fire, (vC.rgb*7. + 2.*pow(max(t, 0.), 3.))*pow(max(t, 0.), 1.5)*1.6, vC.w);
  al *= 1. - .35*vC.w; ALBEDO = c*al; ALPHA = al*(1. - .45*clamp(t*1.4, 0., 1.)); }
