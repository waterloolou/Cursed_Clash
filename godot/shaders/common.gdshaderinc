// one metre in Godot is 44.6 units in the fight
const float U = 44.6;
uniform sampler3D sky_vis : filter_linear, repeat_disable;   // how much open sky reaches each place, worked out once per map
uniform vec4 sky_box = vec4(0., 0., 1., 1.);
float h2(vec2 p){ p = fract(p*vec2(.1031,.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y)*p.x); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1.,0.)), f.x), mix(h2(i+vec2(0.,1.)), h2(i+vec2(1.,1.)), f.x), f.y); }
float fb(vec2 p){ return n2(p)*.52 + n2(p*2.3)*.27 + n2(p*5.1)*.15; }
float h3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z); }
float sky_at(vec3 p){ vec2 q = (p.xz - sky_box.xy)/sky_box.zw; return mix(texture(sky_vis, vec3(q, sqrt(clamp(p.y/3000., 0., 1.))*.9375 + .03125)).r, .16, smoothstep(-6., -60., p.y)); }
