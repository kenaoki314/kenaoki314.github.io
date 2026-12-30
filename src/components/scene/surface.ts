import { DataTexture, RepeatWrapping, LinearFilter, RGBAFormat } from 'three'
import { randomSequence } from './Starfield'

// Adjacent Z slices packed into RG. Hardware interpolation handles X and Y.
const rand = randomSequence(27)
const field = new Uint8Array(65536 * 4)
for (let i = 0; i < 65536; i++) field[i * 4] = rand() * 256
for (let i = 0; i < 65536; i++)
  field[i * 4 + 1] = field[4 * (((i + 37) & 255) + ((i + 256 * 17) & 65280))]
export const noiseMap = new DataTexture(field, 256, 256, RGBAFormat)
noiseMap.magFilter = noiseMap.minFilter = LinearFilter
noiseMap.wrapS = noiseMap.wrapT = RepeatWrapping
noiseMap.needsUpdate = true

export const vertex = `
varying vec3 surface,N,V;
void main(){
 surface=position;
 N=normalMatrix*normal;
 V=-(modelViewMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*vec4(-V,1.);
}`
export const fragment = `
varying vec3 surface,N,V;
uniform vec3 tint,atmosphere,sunDirection;
uniform float stellar,warm,clock,highlight,detail,kind;
uniform sampler2D atlas;
float noise(vec3 p){
 vec3 a=floor(p),b=fract(p); b=b*b*(3.-2.*b);
 vec2 q=a.xy+b.xy+vec2(37.,17.)*a.z;
 vec2 v=texture2D(atlas,(q+.5)/256.).rg;
 return mix(v.x,v.y,b.z);
}
float fb(vec3 p){
 float r=0.,amp=.5;
 for(int i=0;i<7;i++){
  r+=amp*noise(p);
  if(float(i)>=detail)break;
  p=2.09*p.yzx+vec3(5,11,3);amp*=.51;
 }
 return r;
}
float crater(vec3 p){
 vec3 a=floor(p);float d=1.;
 for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){
   vec3 b=a+vec3(x,y,z);
   vec3 c=b+.18+.64*vec3(noise(b),noise(b+77.),noise(b+13.));
   d=min(d,length(p-c));
 }
 return smoothstep(.21,.32,d)*.45+.55*exp(-abs(d-.34)*36.);
}
void main(){
 vec3 p=normalize(surface),n=normalize(N),v=normalize(V),l=normalize(mat3(viewMatrix)*sunDirection);
 float limb=1.-max(0.,dot(n,v)), rim=pow(limb,3.);
 float base=fb(p*4.2),fine=fb(p*54.+base*5.);
 float h=fine, gloss=.02, haze=1.;
 vec3 color=tint,emission=vec3(0.);
 if(kind<.5){
   float g=fb(65.*p+clock*.12+base*5.);
   float granule=fb(p*13.+g*2.-clock*.05);
   vec3 fire=mix(vec3(1.,.19,.018),vec3(3.,1.65,.6),smoothstep(.21,.79,g*.6+granule*.4));
   fire*=1.-.72*smoothstep(.68,.78,granule)*smoothstep(.52,.7,base);
   if(stellar>.5)fire=mix(vec3(.17,.5,1.),vec3(2.,3.,4.),smoothstep(.23,.75,g*.65+granule*.35));
   fire=mix(fire,fire*vec3(2.,.78,.23),warm);
   gl_FragColor=vec4(fire*(1.-.65*rim),1.);
 }else{
 if(kind<1.5){
   float curl=fb(p*vec3(4,10,4)+base*5.+clock*.014);
   float veil=fb(p*vec3(8,40,9)+curl*6.+fine*.46);
   color=mix(vec3(.48,.104,.009),vec3(1.,.79,.36),smoothstep(.2,.75,curl*.42+veil*.58));
   h=veil*.14;haze=1.6;
 }else if(kind<2.5){
   float rock=fb(p*11.+base*3.);
   float cracks=abs(rock+.08*fine-.51);
   h=rock+fine*.7;
   color=mix(vec3(.022,.012,.016),tint*.46,smoothstep(.38,.8,base+.18*fine))*fine;
   emission=vec3(2.,.19,.008)*(1.-smoothstep(.001,.025,cracks))*smoothstep(.42,.68,base);
   haze=.4;
 }else if(kind<3.5 || kind>6.5){
   float pit=crater(p*(kind>6.5?5.:9.)+.16*fine);
   h=fine*.5+pit*.7;
   color=mix(tint*.15,vec3(.59,.6,.65),smoothstep(.2,.85,base*.8+fine*.35))*(.33+pit);
   gloss=kind>6.5?.02:.34;haze=kind>6.5?.025:.36;
 }else if(kind<4.5){
   float continent=fb(p*3.+base*1.35)+fine*.11;
   float land=smoothstep(.57,.59,continent);
   vec3 ocean=mix(vec3(.003,.017,.055),vec3(.02,.13,.24),smoothstep(.32,.6,continent));
   color=mix(ocean,mix(vec3(.024,.081,.038),vec3(.34,.29,.16),fine),land);
   color=mix(color,vec3(.72,.86,1.),smoothstep(.91,1.,abs(p.y)+fine*.06));
   vec3 air=p+vec3(clock*.002,0.,0.);
   float swirl=fb(air*7.+base*1.8);
   float clouds=fb(air*25.+vec3(swirl*7.,base*2.,swirl*3.)+fine*.75);
   float cover=smoothstep(.46,.72,clouds*.72+swirl*.28);
   color=mix(color,vec3(.85,.89,.94)*(.52+fine),cover);
   gloss=(1.-land)*(1.-cover)*.85;h=land*fine*.23+cover*.12;
 }else if(kind<5.5){
   vec3 q=p+vec3(.01*clock,0,0);
   float vortex=length((p.xy-vec2(.32,-.21))*vec2(1,2.7));
   float band=fb(vec3(q.x*3.,q.y*34.+base*1.8+sin(27.*vortex)*exp(-vortex*6.)*4.,q.z*3.));
   color=mix(vec3(.023,.026,.12),vec3(.72,.53,.69),smoothstep(.22,.76,band+.13*base-.09*fine));
   if(stellar>.5)emission=vec3(.28,.65,.94)*smoothstep(.55,.79,band)*(.45+fine);
   h=band*.08;
 }else{
   float fault=abs(fb(p*7.+base*.8)-.49);
   h=fine*.46+fault;
   color=mix(vec3(.023,.18,.34),tint,smoothstep(0.,.084,fault+fine*.018))*(.58+fine);
   gloss=.23;
 }
 vec3 dx=dFdx(-V),dy=dFdy(-V);
 vec3 bump=dFdx(h)*cross(dy,n)+dFdy(h)*cross(n,dx);
 n=normalize(n-.0035*bump/max(.000001,length(cross(dx,dy))));
 float day=dot(n,l);
 float lit=max(0.,day)*.99+.15*smoothstep(-.22,.45,day);
 vec3 c=color*(.018+lit*1.6)+emission;
 c+=gloss*pow(max(0.,dot(reflect(-l,n),v)),mix(14.,110.,fine))*smoothstep(0.,.4,day);
 c+=atmosphere*haze*(rim*.9+.32*pow(limb,1.4))*(.055+1.4*smoothstep(-.34,.6,day));
 c+=vec3(.003,.004,.008)*limb+highlight*vec3(.55,.34,.15)*(.13+rim);
 c=mix(c,c*vec3(1.6,1.,.54)+vec3(.18,.054,.004)*(.2+rim),warm);
 gl_FragColor=vec4(c,1.);
 }
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
