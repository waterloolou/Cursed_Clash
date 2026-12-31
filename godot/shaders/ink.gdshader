shader_type spatial;
render_mode unshaded, shadows_disabled, fog_disabled, depth_test_disabled, depth_draw_never, cull_disabled;
// impact frame: the moment redrawn in ink. Whoever is near the blow becomes hard black and white, the rest flat paper with lines racing out of it
uniform sampler2D scr : hint_screen_texture, filter_linear, repeat_disable; uniform sampler2D dep : hint_depth_texture, filter_nearest, repeat_disable; uniform float uI = 0.; uniform vec2 uF; uniform vec3 uK; uniform float uZ; uniform float uS;
void vertex(){ POSITION = vec4(VERTEX.xy, 1., 1.); }
float hs(float v, float s){ return fract(sin(v*91.7 + s*13.1)*4375.5); }
float dz(vec2 u, mat4 ip){ vec4 q = ip*vec4(u*2. - 1., textureLod(dep, u, 0.).r, 1.); return -q.z/q.w; }
void fragment(){ vec3 q = textureLod(scr, SCREEN_UV, 0.).rgb*1.1; q = q/(q + .6)*1.3; vec2 v = SCREEN_UV, px = 1.2/VIEWPORT_SIZE; vec2 p = (v - uF)*vec2(VIEWPORT_SIZE.x/VIEWPORT_SIZE.y, 1.); float r = length(p), a = atan(p.y, p.x)*7.6394, z = dz(v, INV_PROJECTION_MATRIX), fig = 1. - smoothstep(1.57, 2.7, abs(z - uZ)), l = dot(q, vec3(.3,.59,.11));
  float e = abs(dz(v + vec2(px.x, 0.), INV_PROJECTION_MATRIX) - z) + abs(dz(v - vec2(px.x, 0.), INV_PROJECTION_MATRIX) - z) + abs(dz(v + vec2(0., px.y), INV_PROJECTION_MATRIX) - z) + abs(dz(v - vec2(0., px.y), INV_PROJECTION_MATRIX) - z); e = smoothstep(z*.02, z*.05, e);
  float line = 0.; for(int k=0;k<2;k++){ float f = a*(k==0 ? 1. : 2.7) + float(k)*3.1, c = floor(f), h = hs(c + float(k)*50., uS); float s = .1 + .34*hs(c + 9., uS); line = max(line, step(.42, h)*step(abs(fract(f) - .5), clamp((r - s)*.62, 0., .42))); }
  float lit = step(.3 + .1*hs(floor(v.y*180.), uS), l), paper = uI > 1.5 && uI < 2.5 ? 0. : 1.; vec3 bg = mix(vec3(paper), vec3(1. - paper), line), fg = vec3(paper > .5 ? lit*step(.5, l) : lit); if(uI > 2.5){ bg = mix(uK, vec3(.02), line); fg = vec3(lit); } else if(paper < .5) bg = mix(bg, uK, line*step(.5, hs(floor(a) + 4., uS)));
  float burst = smoothstep(.1, .075, r*(1. + .5*hs(floor(a*1.6), uS))); vec3 c = mix(bg, fg, fig); c = mix(c, vec3(1. - paper), e*fig); c = mix(c, vec3(1.), burst); ALBEDO = c*c*c*14.; }
