shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled, blend_premul_alpha, depth_draw_never, skip_vertex_transform;
#include "res://shaders/common.gdshaderinc"
// energy: a hot core inside churning, see-through shells
varying vec3 vN; varying vec3 vP; varying vec4 vB; varying vec4 vC;
void vertex(){ vec4 a = vec4(MODEL_MATRIX[0][0], MODEL_MATRIX[1][0], MODEL_MATRIX[2][0], MODEL_MATRIX[3][0]), b = vec4(MODEL_MATRIX[0][1], MODEL_MATRIX[1][1], MODEL_MATRIX[2][1], MODEL_MATRIX[3][1]), c = vec4(MODEL_MATRIX[0][2], MODEL_MATRIX[1][2], MODEL_MATRIX[2][2], MODEL_MATRIX[3][2]); vB = b; vC = c; vP = VERTEX; vN = (VIEW_MATRIX*vec4(VERTEX, 0.)).xyz; VERTEX = (VIEW_MATRIX*vec4((VERTEX*a.w + a.xyz)/U, 1.)).xyz; NORMAL = vN; }
void fragment(){ float t = TIME; float nv = clamp(dot(normalize(vN), VIEW), 0., 1.), l = vB.y; vec3 c = vec3(0.); float al = 0.; if(vB.z < .5){ vec3 p = vP; float s = t*vB.w + vB.x, k = cos(s + p.y*2.4), j = sin(s + p.y*2.4); p.xz = mat2(vec2(k, -j), vec2(j, k))*p.xz; vec3 w = vec3(n3(p*2.6 + t*.9), n3(p*2.6 + 7. - t*.7), n3(p*2.6 + 13.)); float n = n3(p*3.4 + w*2.1 + vec3(0., t*1.6, 0.)); float so = smoothstep(.02, .75, nv), ve = pow(1. - abs(n - .5)*2., 6.), core = pow(nv, 9.); c = vC.rgb*(ve*4.5 + .35*n)*so + (vC.rgb*1.6 + .9)*core*(1.6 + 2.*n); al = .3*so*n; }
  else if(vB.z < 1.5){ float rim = pow(1. - nv, 5.); c = mix(vC.rgb, vec3(1.), .6)*rim*.35*(.4 + n3(vP*5. + vB.x)); }
  else { float rim = pow(1. - nv, 2.5); c = vC.rgb*(rim*1.4 + .05); } ALBEDO = c*l; ALPHA = al*l; }
