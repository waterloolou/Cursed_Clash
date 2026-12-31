shader_type spatial;
render_mode /*MODE*/;
#include "res://shaders/common.gdshaderinc"
uniform vec4 col = vec4(1.); varying float vP; varying vec3 vW;
void vertex(){ vP = UV.x; vW = (MODEL_MATRIX*vec4(VERTEX, 1.)).xyz*U; }
void fragment(){ int pt = int(vP + .5); vec3 c = col.rgb; if(pt==1) c = vec3(.012,.015,.018); else if(pt==2) c = vec3(.018); else if(pt==3) c = vec3(.5); else if(pt==4) c = vec3(.8); else if(pt==5) c = vec3(.35,.01,.01); else if(pt==6) c = vec3(.7);
  ALBEDO = c; ROUGHNESS = pt==1 ? .04 : pt==2 ? .8 : pt==3 ? .3 : pt==0 ? .22 : .15; METALLIC = pt==3 ? 1. : pt==0 ? .4 : 0.; if(pt==0){ CLEARCOAT = .8; CLEARCOAT_ROUGHNESS = .06; } if(pt==5) EMISSION = vec3(.25,.01,.005); AO = sky_at(vW + vec3(0., 12., 0.)); AO_LIGHT_AFFECT = 0.; }
