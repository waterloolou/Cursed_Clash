shader_type spatial;
render_mode cull_disabled, skip_vertex_transform;
#include "res://shaders/common.gdshaderinc"
// a carpet of blades that follows the camera; each tuft stands wherever its cell of the lawn map says grass
uniform sampler2D lawn : filter_nearest, repeat_disable; uniform float world = 1.; const int N = 220; const float CELL = 9.;
varying float vH; varying vec3 vC; varying vec3 vW;
void vertex(){ vec2 g = vec2(float(INSTANCE_ID%N), float(INSTANCE_ID/N)) - float(N)*.5, c = floor(CAMERA_POSITION_WORLD.xz*U/CELL) + g; float r = h2(c), r2 = h2(c + 31.7); vec2 p = (c + vec2(r, r2))*CELL, q = p/world; vec4 L = textureLod(lawn, q, 0.); float far = length(p - CAMERA_POSITION_WORLD.xz*U), ok = L.g*(1. - smoothstep(float(N)*CELL*.36, float(N)*CELL*.49, far))*step(0., q.x)*step(0., q.y)*step(q.x, 1.)*step(q.y, 1.);
  float patch = n2(p/85.), h = (5. + 4.5*patch + 2.5*r)*ok, a = r*6.283; vH = UV.y; vec3 v = VERTEX; v.xz = mat2(vec2(cos(a), sin(a)), vec2(-sin(a), cos(a)))*v.xz; float gu = n2(p/190. + TIME*.55)*.9 + .25*sin(TIME*3.1 + p.x*.1 + r*6.); vec3 w = vec3(p.x, L.r, p.y) + vec3(v.x, v.y*h, v.z)*vec3(ok, 1., ok) + vec3(1., 0., .55)*gu*v.y*v.y*h*.55; if(ok < .05) w.y = -1e5; vW = w; vC = mix(vec3(.055, .105, .022), vec3(.105, .15, .035), patch*.6 + .4*r2); VERTEX = (VIEW_MATRIX*vec4(w/U, 1.)).xyz; NORMAL = vec3(0., 0., 1.); }
void fragment(){ ALBEDO = vC*mix(.35, 1.25, vH); ROUGHNESS = .75; SPECULAR = .25; BACKLIGHT = vC*vH*vec3(1.1, 1.2, .4); NORMAL = normalize((VIEW_MATRIX*vec4(0., 1., 0., 0.)).xyz); AO = sky_at(vW + vec3(0., 12., 0.))*mix(.5, 1., vH); AO_LIGHT_AFFECT = .3; }
